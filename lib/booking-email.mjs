// Transactional "your booking is confirmed" e-mail (TR / EN / RU).
//
// * Informational only: no campaign, discount or promotional content, so it
//   is not a commercial electronic message. Keep it that way when editing.
// * Every value from the database is escaped for HTML and stripped of line
//   breaks where it could reach a header.

export const BOOKING_EMAIL_LOCALES = Object.freeze(['tr', 'en', 'ru']);

const COPY = Object.freeze({
  tr: Object.freeze({
    subject: 'Rezervasyonunuz başarıyla yapıldı',
    greeting: (name) => `Sayın ${name},`,
    intro: 'Rezervasyonunuz başarıyla yapıldı.',
    reference: 'Rezervasyon numarası',
    tour: 'Tur',
    date: 'Tarih',
    guests: 'Kişi sayısı',
    next:
      'Ödeme ve seyahatinizin ayrıntıları için ekibimiz sizinle ayrıca iletişime geçecektir. ' +
      'Sorularınız için bu e-postayı yanıtlayabilirsiniz.',
    closing: 'İyi yolculuklar dileriz,',
    company:
      'Cappadocia Deluxe Turizm Ticaret Ltd. Şti. · A Grubu Seyahat Acentası Belge No: 2489',
    notice: 'Bu e-posta, rezervasyonunuzla ilgili bilgilendirme amacıyla gönderilmiştir.',
  }),
  en: Object.freeze({
    subject: 'Your booking is confirmed',
    greeting: (name) => `Dear ${name},`,
    intro: 'Your booking has been confirmed.',
    reference: 'Booking reference',
    tour: 'Tour',
    date: 'Date',
    guests: 'Guests',
    next:
      'Our team will contact you separately about payment and the details of your trip. ' +
      'If you have any questions, simply reply to this e-mail.',
    closing: 'We wish you a wonderful trip,',
    company:
      'Cappadocia Deluxe Turizm Ticaret Ltd. Şti. · Group A travel agency, licence no. 2489',
    notice: 'This e-mail was sent to inform you about your booking.',
  }),
  ru: Object.freeze({
    subject: 'Ваше бронирование подтверждено',
    greeting: (name) => `Здравствуйте, ${name}!`,
    intro: 'Ваше бронирование успешно подтверждено.',
    reference: 'Номер бронирования',
    tour: 'Тур',
    date: 'Дата',
    guests: 'Количество гостей',
    next:
      'Наша команда свяжется с вами отдельно по вопросам оплаты и деталей поездки. ' +
      'Если у вас есть вопросы, просто ответьте на это письмо.',
    closing: 'Желаем вам приятного путешествия,',
    company:
      'Cappadocia Deluxe Turizm Ticaret Ltd. Şti. · туристическое агентство группы A, лицензия № 2489',
    notice: 'Это письмо отправлено для информирования о вашем бронировании.',
  }),
});

const BRAND = 'Cappadocia Tour Booking';

const oneLine = (value, max) =>
  String(value ?? '')
    .replace(/[\r\n\t\u2028\u2029]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, max);

export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** "2027-05-15" -> "15 Mayıs 2027" / "15 May 2027" / "15 мая 2027 г." */
export function formatTravelDate(isoDate, locale) {
  if (typeof isoDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return oneLine(isoDate, 20);
  }
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDate;
  const tag = {tr: 'tr-TR', en: 'en-GB', ru: 'ru-RU'}[locale] || 'en-GB';
  try {
    return date.toLocaleDateString(tag, {
      timeZone: 'UTC',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return isoDate;
  }
}

/**
 * Builds the confirmation e-mail for one booking.
 * @returns {{subject:string,text:string,html:string,locale:string}}
 */
export function buildBookingConfirmationEmail({
  locale,
  reference,
  name,
  tourTitle,
  travelDate,
  adults,
}) {
  const lang = BOOKING_EMAIL_LOCALES.includes(locale) ? locale : 'en';
  const c = COPY[lang];
  const ref = oneLine(reference, 40);
  const guest = oneLine(name, 140) || BRAND;
  const tour = oneLine(tourTitle, 200);
  const date = formatTravelDate(travelDate, lang);
  const guests = Number.isInteger(adults) ? String(adults) : oneLine(adults, 4);

  const rows = [
    [c.reference, ref],
    [c.tour, tour],
    [c.date, date],
    [c.guests, guests],
  ];

  const subject = oneLine(`${c.subject} · ${ref}`, 160);

  const text = [
    c.greeting(guest),
    '',
    c.intro,
    '',
    ...rows.map(([label, value]) => `${label}: ${value}`),
    '',
    c.next,
    '',
    c.closing,
    BRAND,
    '',
    '—',
    c.company,
    c.notice,
    '',
  ].join('\n');

  const e = escapeHtml;
  const rowHtml = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px 16px 8px 0;color:#6b7d76;font-size:14px;white-space:nowrap;vertical-align:top">${e(label)}</td>` +
        `<td style="padding:8px 0;color:#123c34;font-size:15px;font-weight:600">${e(value)}</td></tr>`
    )
    .join('');

  const html =
    `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8">` +
    `<meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(subject)}</title></head>` +
    `<body style="margin:0;padding:0;background:#faf9f6;font-family:Arial,Helvetica,sans-serif">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#faf9f6;padding:32px 12px">` +
    `<tr><td align="center">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e5e2d9">` +
    `<tr><td style="padding:28px 32px 8px;color:#a47a46;font-size:12px;letter-spacing:3px;font-weight:700">CAPPADOCIA TOUR BOOKING</td></tr>` +
    `<tr><td style="padding:8px 32px 0;color:#123c34;font-family:Georgia,serif;font-size:26px;line-height:1.3">${e(c.intro)}</td></tr>` +
    `<tr><td style="padding:20px 32px 0;color:#526760;font-size:15px;line-height:1.7">${e(c.greeting(guest))}</td></tr>` +
    `<tr><td style="padding:16px 32px 0"><table role="presentation" cellpadding="0" cellspacing="0" style="border-top:1px solid #e5e2d9;border-bottom:1px solid #e5e2d9;width:100%">${rowHtml}</table></td></tr>` +
    `<tr><td style="padding:20px 32px 0;color:#526760;font-size:15px;line-height:1.7">${e(c.next)}</td></tr>` +
    `<tr><td style="padding:20px 32px 28px;color:#526760;font-size:15px;line-height:1.7">${e(c.closing)}<br><strong style="color:#123c34">${BRAND}</strong></td></tr>` +
    `</table>` +
    `<p style="max-width:560px;margin:16px auto 0;color:#82918b;font-size:12px;line-height:1.6">${e(c.company)}<br>${e(c.notice)}</p>` +
    `</td></tr></table></body></html>`;

  return {subject, text, html, locale: lang};
}
