/** Cloudflare Access verification. Fail-closed: a forwarded email/header alone is NEVER trusted. */
const b64url = input => {
  if (!/^[A-Za-z0-9_-]+$/.test(input)) throw new Error('Invalid JWT encoding');
  const b64 = input.replace(/-/g,'+').replace(/_/g,'/');
  return Uint8Array.from(atob(b64 + '='.repeat((4-b64.length%4)%4)),c=>c.charCodeAt(0));
};
const decodeJson = input => JSON.parse(new TextDecoder().decode(b64url(input)));
const hostIsValid = domain => typeof domain === 'string' && /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(domain) && domain.endsWith('.cloudflareaccess.com');

export async function verifyAccessJwt(jwt,{teamDomain,audience,allowEmails,fetcher = fetch,nowSeconds = Math.floor(Date.now()/1000)}={}) {
  if (!hostIsValid(teamDomain) || typeof audience !== 'string' || audience.length < 8) return null;
  const allowed = String(allowEmails||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
  if (!allowed.length || typeof jwt !== 'string' || jwt.length > 12000) return null;
  try {
    const parts = jwt.split('.');
    if (parts.length !== 3 || parts.some(p=>!p)) return null;
    const header = decodeJson(parts[0]);
    const body = decodeJson(parts[1]);
    if (header.alg !== 'RS256' || typeof header.kid !== 'string') return null;
    if (body.iss !== `https://${teamDomain}` || !Array.isArray(body.aud) || !body.aud.includes(audience)) return null;
    if (!Number.isInteger(body.exp) || body.exp <= nowSeconds) return null;
    if (body.nbf !== undefined && body.nbf > nowSeconds) return null;
    if (body.iat !== undefined && body.iat > nowSeconds + 60) return null;
    if (typeof body.email !== 'string' || !allowed.includes(body.email.toLowerCase())) return null;
    const resp = await fetcher(`https://${teamDomain}/cdn-cgi/access/certs`);
    if (!resp.ok) return null;
    const certs = await resp.json();
    const jwk = Array.isArray(certs.keys) ? certs.keys.find(key=>key.kid===header.kid && key.kty==='RSA') : null;
    if (!jwk) return null;
    const key = await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
    const data = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
    const valid = await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,b64url(parts[2]),data);
    return valid ? {email:body.email,sub:body.sub} : null;
  } catch {return null;}
}
export function accessSettings(config){return {
 teamDomain:config.ACCESS_TEAM_DOMAIN,
 audience:config.ACCESS_AUD,
 allowEmails:config.ADMIN_ALLOWED_EMAILS,
};}
