# cappadociatourbooking.com — Cloudflare / Isimtescil yayina alma rehberi

## Durum (v0.5)

Kaynak kod React + Vinext/Vite + Tailwind; Cloudflare Worker ve D1 konfigu eklendi.
**Bu dosyalar hesapta yayina alindi anlamina gelmez.** Bu pakette etkin odeme veya
musteri verisi toplama yoktur. `CTB_ENABLE_ENQUIRIES` varsayilan olarak KAPALI.

## 1. Guvenli test yayini (kendi bilgisayarinda / gelistiricide)

1. Node.js 22+ kur. Bu arsivi ac; bir terminalde proje klasorune gec.
2. `npm install` (internet gerekir). Kurulan kesin bagimliliklari `package-lock.json` ile sabitle.
3. `npm test && npm run preflight && npm run build` calistir; hata olmadan bitmeli.
4. Cloudflare hesabini firma kontrolunde olustur; yetkileri ve 2FA'yi ayarla.
5. `npx cf auth login` ile **kendi tarayicinda** oturum ac. Sifre, API tokeni, kimlik dogrulama kodu veya domain giris bilgisini sohbette paylasma.
6. `npm run deploy` ile once otomatik Workers test adresine yayina al. Bu dosyada worker adi `cappadociatourbooking` olarak tanimlidir.
7. `https://<workers-test-adresi>/api/health` adresinde `status=ok`, `enquiryIntake=disabled`, `payment=disabled` gor. Ana sayfa, 41 urun, filtre, TR/EN/RU ve WhatsApp'i test et.
8. Buradaki `cloudflare.config.ts`, Vinext'in 27.11.2026 dokumaniyla hazirlandi. `@cloudflare/vite-plugin` v2 RC ve `cf` RC hizla degisiyor. Paketlerin surum uyumunu ve Cloudflare build ciktilarini ilk dagitimda mutlaka dogrula.

Kaynaklar:
https://vinext.dev/docs/deploying/cloudflare
https://developers.cloudflare.com/cf/projects/cloudflare-config/

## 2. D1 kaydi (talep formunu acmadan once)

- `cloudflare.config.ts` icinde `DB: bindings.d1({ name: 'cappadociatourbooking-enquiries' })` tanimlidir.
- Cloudflare uzerinde var olan/kendiliginden olusturulan D1 kaydini kontrol et; **yeni ve bos veritabani** oldugundan emin ol.
- `migrations/0001_enquiries.sql` tablosunu D1'e uygula. Onceden var olan baska veritabanina korlemesine uygulama.
- Sema: acenta/son kullanici **teklif talepleri** icindir; rezervasyon, tahsilat veya kisi kimlik dogrulama tablosu degildir.
- Kayitlar icin silme/saklama plani ve veri sorumlulugu sureci olustur.

## 3. Musteri talebi toplama — ayri guvenlik kapisi

Asagidakiler birlikte hazir olmadan `CTB_ENABLE_ENQUIRIES=true` yapma:

- Firma adina dogrulanmis kisisel veri aydinlatma metni (HTTPS), saklama/silme ve operasyon sureci.
- Cloudflare Turnstile site key ve **gizli** Turnstile secret. Secret kodda degil Workers Secret olarak tutulacak.
- `/admin` ve `/api/admin/*` icin Cloudflare Access kurallari, ekip e-posta izin listesi, `ACCESS_TEAM_DOMAIN`, `ACCESS_AUD`.
- Cloudflare hesabinda formun gonderdigini D1'e kaydedip panelin kaydi gosterdigi uc test; yanlis JWT ve CAPTCHA engellenmeli.
- Yazili fiyat/kontenjan teyit mekanizmasi ve spam hacmini sinirlayacak kontroller.

Gelistiricinin yerlestirecegi **secret olmayan** build/deploy ayarlari:

- `CTB_ENABLE_ENQUIRIES=true`
- `CTB_TURNSTILE_SITE_KEY=<public_site_key>`
- `CTB_PRIVACY_NOTICE_URL=https://cappadociatourbooking.com/...`
- `CTB_PRIVACY_NOTICE_VERSION=<surum>`
- `CTB_ACCESS_TEAM_DOMAIN=<firmanin_access_takim_domeni>`
- `CTB_ACCESS_AUD=<cloudflare_access_audience>`
- `CTB_ADMIN_ALLOWED_EMAILS=<izin_verilen_kurumsal_eposta_listesi>`

Ardindan `TURNSTILE_SECRET` Workers secret bindingini Cloudflare uzerinde tanimla.
**Bu adimdan once gercek musteri bilgilerini sisteme gonderme.**

## 3a. Pazarlama izinleri (e-posta / SMS / WhatsApp) — ayri ikinci kapi

Talep formu acik olsa bile kampanya kutulari ayrica acilmadikca GORUNMEZ.
Asagidakiler tamamlanmadan `CTB_ENABLE_MARKETING_CONSENT=true` yapma:

- `migrations/0002_marketing_consent.sql` once YEREL D1'de denenmeli, sonra canli D1'e uygulanmali.
  Preview adresleri canli D1'i kullanir; preview'da test talebi gondermek canli veritabanina yazar.
  **Durum (5 Aralik 2026): 0002 canli D1'e uygulandi** (tablo + 3 indeks; o an `enquiries` 0 kayit).
  Uygulama oncesi Time Travel bookmark: `00000009-00000000-00005138-7a2816fa168a8a9f0c94422359209255`.
  Komutlar elle calistirildigi icin `d1_migrations` kaydi yoktur; tum CREATE komutlari `IF NOT EXISTS`
  oldugundan `wrangler d1 migrations apply` sonradan calistirilsa da mevcut tablo ve kayitlara dokunmaz.
- `lib/marketing-consent.mjs` icine hukuken onaylanmis, sonu `-draft` ile bitmeyen yeni bir metin surumu eklenmeli.
  Taslak surumler calisma aninda reddedilir.
- Izin geri cekme (opt-out) yolu ve IYS aktarim sureci hazir olmali.
- `MARKETING_LINK_SECRET` Workers secret olarak tanimlanmali (en az 32 rastgele karakter).
  Abonelikten cikma baglantilari (`/unsubscribe?t=...`) bu anahtarla imzalanir; anahtar yoksa kampanya kutulari acilmaz.
  Anahtar degistirilirse daha once gonderilen baglantilar gecersiz olur.
- Kampanya izni toplama sonradan kapatilirsa eski baglantilar calismaya devam etsin diye `CTB_ENABLE_MARKETING_LINKS=true` birak.

Ayarlar (secret degil):

- `CTB_ENABLE_MARKETING_CONSENT=true`
- `CTB_MARKETING_CONSENT_VERSION=<onayli_surum>`

> Karar (Aralik 2026): Site kampanya/tanitim iletisi GONDERMEZ. Bu bolumdeki
> pazarlama izni ozelligi kapali kalir; `CTB_ENABLE_MARKETING_CONSENT` acilmaz.

## 3b. Rezervasyon onay e-postasi (yalnizca bilgilendirme)

Yonetici panelinde "Rezervasyonu onayla ve e-posta gonder" dugmesine basildiginda
musteriye kendi dilinde (TR/EN/RU) TEK bir "Rezervasyonunuz basariyla yapildi"
e-postasi gider. Ayni rezervasyon icin ikinci kez gonderilmez; yalnizca basarisiz
gonderim tekrar denenebilir. `enquiries` tablosu degistirilmez.

- Bu e-postaya kampanya, indirim veya tanitim icerigi EKLENMEZ (ticari ileti olur).
- Talep formu acik olmadan (`CTB_ENABLE_ENQUIRIES=true`) bu ozellik de acilmaz.

Acmadan once:

1. `migrations/0003_booking_confirmations.sql` once YEREL D1'de denenmeli (`npm run test:d1`),
   sonra canli D1'e uygulanmali. Yalnizca yeni tablo ve indeks ekler.
   **Durum (5 Aralik 2026): 0003 canli D1'e uygulandi** (sema dosyayla birebir; tum tablolar 0 kayit).
   Uygulama oncesi Time Travel bookmark: `0000000d-00000002-00005138-b6211217661e561cf32f714e359cc698`.
2. Cloudflare panelinde Email Service (Email Sending) bolumunde
   `cappadociatourbooking.com` gonderici alan adi olarak eklenmeli; Cloudflare'in
   onerdigi SPF/DKIM DNS kayitlari eklenip dogrulanmali.
3. Gondermeden once kendi e-posta adresinle bir test talebi olusturup onayla ve
   gelen e-postayi kontrol et.

Ayarlar (secret degil):

- `CTB_ENABLE_BOOKING_EMAIL=true`
- `CTB_BOOKING_EMAIL_FROM=rezervasyon@cappadociatourbooking.com`
- `CTB_BOOKING_EMAIL_REPLY_TO=info@cappadociatourbooking.com` (istege bagli; varsayilan budur)

## 4. Domain — Isimtescil'den Cloudflare'a

**Once Workers test adresinde uygulama calismali.** Sonra:

1. Cloudflare Dashboard > Add domain > `cappadociatourbooking.com` ekle.
2. Cloudflare'in bu alan adi icin verdigi **iki ad sunucusunu (nameserver)** kaydet.
3. Isimtescil panelinde domainin nameserver alanlarini Cloudflare'in sana verdigi degerlerle degistir.
4. Zone Active olduktan sonra Worker > Settings > Domains & Routes > Add Custom Domain ile `cappadociatourbooking.com` ekle. Cloudflare DNS kaydi ve TLS sertifikasini olusturur.
5. `www.cappadociatourbooking.com` yonlendirmesi, mevcut DNS kayitlari ve olasi e-posta MX/SPF/DKIM ayarlari ayri kontrol edilmeli. Ad sunucularini degistirmeden once mevcut DNS kayitlarini yedekle.

Domain/SSL rehberi:
https://developers.cloudflare.com/workers/configuration/routing/custom-domains/

## 5. Gercek online satis — daha SONRA

- Gercek tedarikci/hizmet kapsam/fiyat ve rezervasyon kosullari onaylanmali.
- Odeme saglayicisi firma adina basvurusu, yabanci kart destekleri ve para birimi teyidi.
- Sadece odeme basarisi onaylandiktan sonra rezervasyonu kesinlestiren webhook ve idempotency.
- Iptal, iade, vergilendirme ve faturalandirma; odeme ve kayit kontrolleri.
- Sirketin ticaret/seyahat faaliyetine uygun yasal metinleri ve yayin uyumlulugu.
- Arama motorlarina acilmadan once `app/layout.tsx` icindeki `robots: {index:false}` bilincli sekilde gozden gecirilmeli.

## Bu paketin sinirlari

- Cloudflare hesabi veya Isimtescil paneli bu calismada degistirilMEDI.
- Production build internet ve npm bagimliliklari olmadigindan bu ortamda calistirilAMADI.
- `cloudflare.config.ts` Cloudflare'in ilgili donem dokumanina gore taslaktir; canli build ile henuz dogrulanmadi.
- Simdilik WhatsApp disinda gercek veri toplayan hizmet acilmaz.
