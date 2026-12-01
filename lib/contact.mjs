/** Public business contact. Never expose staff/private credentials in source. */
export const CONTACT_PHONE_DISPLAY = '+90 537 367 80 67';
export const CONTACT_PHONE_E164 = '+905373678067';
export const CONTACT_PHONE_WHATSAPP = '905373678067';
export const TARGET_DOMAIN = 'cappadociatourbooking.com';
export function whatsappUrl(message) {
  return `https://wa.me/${CONTACT_PHONE_WHATSAPP}?text=${encodeURIComponent(message)}`;
}
export function tourEnquiryMessage(name,tourTitle,date,guests,option,notes) {
  const lines=[
    'Merhaba Cappadocia Tour Booking,',
    `${tourTitle} için fiyat ve müsaitlik bilgisi almak istiyorum.`,
    `Seyahat tarihi: ${date || 'Henüz belirlenmedi'}`,
    `Kişi sayısı: ${guests}`,
  ];
  if (option) lines.push(`Seçenek: ${option}`);
  if (name.trim()) lines.push(`İsim: ${name.trim().slice(0,140)}`);
  if (notes?.trim()) lines.push(`Not: ${notes.trim().slice(0,500)}`);
  lines.push('Lütfen güncel fiyatı ve hizmet kapsamını teyit eder misiniz?');
  return lines.join('\n');
}
