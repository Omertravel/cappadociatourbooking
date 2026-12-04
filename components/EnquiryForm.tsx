
'use client';

import {useEffect, useRef, useState} from 'react';
import type {FormEvent} from 'react';
import {useLanguage} from './LanguageProvider';
import type {Tier} from '../lib/catalog';
import {
  getConsentText,
  normalizeMarketingPhone,
} from '../lib/marketing-consent.mjs';
import type {MarketingChannel} from '../lib/marketing-consent.mjs';

type Props = {
  slug: string;
  tier?: Tier;
  adults: number;
  singleRooms?: number | null;
  travelDate: string;
};

type Options = {
  enabled: boolean;
  siteKey?: string;
  privacyUrl?: string;

  // Only enabled after server-side consent storage is ready.
  marketingConsentEnabled?: boolean;
  marketingConsentVersion?: string;
};

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: Record<string, unknown>
  ) => string;
  remove?: (id: string) => void;
  reset?: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const copy = {
  tr: {
    title: 'Teklif talebini kaydet',
    subtitle:
      'Ödeme veya kesin rezervasyon değildir. Ekibimiz müsaitliği kontrol edip bilgi verir.',
    name: 'Ad soyad',
    email: 'E-posta (isteğe bağlı)',
    phone: 'Telefon / WhatsApp (isteğe bağlı)',
    notes: 'Ek talepler',

    privacyBefore:
      'Kişisel verilerinizin nasıl işlendiğini',
    privacy: 'KVKK Aydınlatma Metni',
    privacyAfter: 'üzerinden inceleyebilirsiniz.',

    marketingTitle: 'Kampanya izinleri (isteğe bağlı)',
    marketingInfo:
      'Bu tercihler teklif talebinizi etkilemez. İstemediğiniz kanalları işaretlemeyebilirsiniz.',
    // Checkbox wording comes from lib/marketing-consent.mjs (server-recorded).
    phoneHint:
      'SMS veya WhatsApp izni için telefonu ülke koduyla yazın (ör. +90 5xx xxx xx xx).',
    reload:
      'Form güncellendi. Lütfen sayfayı yenileyip tekrar deneyin.',
    date: 'Lütfen ileri bir seyahat tarihi seçin.',
    invalidEmail: 'E-posta adresi geçersiz.',
    invalidPhone: 'Telefon numarası geçersiz.',
    marketingNeedsEmail:
      'E-posta ile kampanya almak için e-posta adresinizi girin.',
    marketingNeedsPhone:
      'SMS veya WhatsApp ile kampanya almak için telefonu ülke koduyla girin (ör. +90).',

    submit: 'Talep kaydet',
    loading: 'Gönderiliyor...',
    sent: 'Talebiniz alındı. Referans: ',
    required:
      'Tarih ve kişi sayısını seçin; adınızı ve e-posta veya telefonunuzu girin.',
    security: 'Güvenlik doğrulaması gerekli.',
    fail:
      'Talep kaydedilemedi. WhatsApp üzerinden yazabilirsiniz.',
  },

  en: {
    title: 'Save a quote request',
    subtitle:
      'This is not a payment or confirmed booking. Our team will check availability.',
    name: 'Full name',
    email: 'Email (optional)',
    phone: 'Phone / WhatsApp (optional)',
    notes: 'Notes',

    privacyBefore:
      'You can learn how your personal data is processed in our',
    privacy: 'Privacy Notice',
    privacyAfter: '.',

    marketingTitle: 'Marketing preferences (optional)',
    marketingInfo:
      'These preferences do not affect your enquiry. You can leave all options unchecked.',
    phoneHint:
      'For SMS or WhatsApp offers, enter your phone with country code (e.g. +44 7xxx xxxxxx).',
    reload:
      'The form has been updated. Please reload the page and try again.',
    date: 'Please choose a future travel date.',
    invalidEmail: 'Please enter a valid email address.',
    invalidPhone: 'Please enter a valid phone number.',
    marketingNeedsEmail:
      'Enter your email address to receive offers by email.',
    marketingNeedsPhone:
      'Enter your phone number with country code (e.g. +1) to receive offers by SMS or WhatsApp.',

    submit: 'Submit enquiry',
    loading: 'Sending...',
    sent: 'Your request reference: ',
    required:
      'Select a date and guests, then enter your name and email or phone.',
    security: 'Security verification required.',
    fail:
      'We could not save the request. Please use WhatsApp.',
  },

  ru: {
    title: 'Отправить запрос',
    subtitle:
      'Это не оплата и не подтверждение бронирования. Менеджер проверит наличие мест.',
    name: 'Имя и фамилия',
    email: 'Эл. почта (необязательно)',
    phone: 'Телефон / WhatsApp (необязательно)',
    notes: 'Пожелания',

    privacyBefore:
      'Информацию об обработке персональных данных можно найти в',
    privacy: 'Уведомлении о конфиденциальности',
    privacyAfter: '.',

    marketingTitle:
      'Согласие на рекламные сообщения (необязательно)',
    marketingInfo:
      'Выбор этих параметров не влияет на отправку запроса. Все пункты можно оставить неотмеченными.',
    phoneHint:
      'Для предложений по SMS или WhatsApp укажите телефон с кодом страны (например, +7 9xx xxx-xx-xx).',
    reload:
      'Форма обновилась. Пожалуйста, обновите страницу и попробуйте снова.',
    date: 'Выберите будущую дату поездки.',
    invalidEmail: 'Укажите корректный адрес эл. почты.',
    invalidPhone: 'Укажите корректный номер телефона.',
    marketingNeedsEmail:
      'Укажите эл. почту, чтобы получать предложения по эл. почте.',
    marketingNeedsPhone:
      'Укажите телефон с кодом страны (например, +7), чтобы получать предложения по SMS или WhatsApp.',

    submit: 'Отправить',
    loading: 'Отправка...',
    sent: 'Номер вашего запроса: ',
    required:
      'Выберите дату и число гостей, укажите имя и эл. почту или телефон.',
    security: 'Пройдите проверку безопасности.',
    fail:
      'Не удалось сохранить запрос. Напишите в WhatsApp.',
  },
};

type CopyKey = keyof (typeof copy)['tr'];

// Server error messages (lib/enquiries.mjs) shown in the visitor's language.
// Anything not listed falls back to a status-based or generic message.
const SERVER_ERRORS: Record<string, CopyKey> = {
  'Choose a valid travel date': 'date',
  'Please enter your name': 'required',
  'Email or telephone is required': 'required',
  'Invalid email address': 'invalidEmail',
  'Invalid phone number': 'invalidPhone',
  'Security verification failed': 'security',
  'Marketing preferences have changed. Please reload the page and try again.':
    'reload',
  'Enter an email address to receive offers by email':
    'marketingNeedsEmail',
  'Enter your phone number with country code (e.g. +90) to receive offers by SMS or WhatsApp':
    'marketingNeedsPhone',
};

function localizeServerError(
  l: (typeof copy)['tr'],
  message: unknown,
  status: number
) {
  if (typeof message === 'string' && message in SERVER_ERRORS) {
    return l[SERVER_ERRORS[message]];
  }
  if (status === 409) return l.reload;
  if (status === 403) return l.security;
  return l.fail;
}

function getPrivacyUrl(value?: string) {
  if (!value) return '/privacy';

  if (value.startsWith('/') && !value.startsWith('//')) {
    return value;
  }

  try {
    const url = new URL(value);
    if (url.protocol === 'https:') {
      return url.toString();
    }
  } catch {
    // Use the local privacy page.
  }

  return '/privacy';
}

export function EnquiryForm({
  slug,
  tier,
  adults,
  singleRooms,
  travelDate,
}: Props) {
  const {lang} = useLanguage();
  const l = copy[lang];

  const [options, setOptions] = useState<Options>({
    enabled: false,
  });

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');

  // Marketing preferences are independent and optional.
  const [marketingEmail, setMarketingEmail] = useState(false);
  const [marketingSms, setMarketingSms] = useState(false);
  const [marketingWhatsApp, setMarketingWhatsApp] =
    useState(false);

  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [reference, setReference] = useState('');
  const [busy, setBusy] = useState(false);
  const [bot, setBot] = useState('');

  const widgetRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;

    fetch('/api/enquiries/availability', {
      cache: 'no-store',
    })
      .then((response) =>
        response.ok
          ? (response.json() as Promise<Record<string, unknown>>)
          : null
      )
      .then((data) => {
        if (active && data) {
          const text = (value: unknown) =>
            typeof value === 'string' ? value : undefined;

          setOptions({
            enabled: data.enabled === true,
            siteKey: text(data.siteKey),
            privacyUrl: text(data.privacyUrl),
            marketingConsentEnabled:
              data.marketingConsentEnabled === true,
            marketingConsentVersion: text(
              data.marketingConsentVersion
            ),
          });
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (
      !options.enabled ||
      !options.siteKey ||
      !widgetRef.current
    ) {
      return;
    }

    let disposed = false;
    let widgetId: string | null = null;

    const init = () => {
      if (
        disposed ||
        !widgetRef.current ||
        !window.turnstile
      ) {
        return;
      }

      widgetId = window.turnstile.render(
        widgetRef.current,
        {
          sitekey: options.siteKey,
          callback: (value: string) => {
            setToken(value);
          },
          'expired-callback': () => {
            setToken('');
          },
          'error-callback': () => {
            setToken('');
          },
        }
      );

      widgetIdRef.current = widgetId;
    };

    if (window.turnstile) {
      init();
    } else {
      const script = document.createElement('script');
      script.src =
        'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.onload = init;

      document.head.appendChild(script);

      return () => {
        disposed = true;

        if (widgetId) {
          window.turnstile?.remove?.(widgetId);
        }

        widgetIdRef.current = null;
        script.remove();
      };
    }

    return () => {
      disposed = true;

      if (widgetId) {
        window.turnstile?.remove?.(widgetId);
      }

      widgetIdRef.current = null;
    };
  }, [options.enabled, options.siteKey]);

  if (!options.enabled) {
    return null;
  }

  const privacyUrl = getPrivacyUrl(options.privacyUrl);

  // This must only be true when the backend confirms
  // that it can persist consent evidence in D1.
  // The checkbox wording is the exact text the server will hash and record
  // for this version; if this page does not know the version, show nothing.
  const consentText = (channel: MarketingChannel) =>
    getConsentText(options.marketingConsentVersion, lang, channel);

  const marketingReady =
    options.marketingConsentEnabled === true &&
    typeof options.marketingConsentVersion === 'string' &&
    options.marketingConsentVersion.trim().length > 0 &&
    consentText('email') !== null &&
    consentText('sms') !== null &&
    consentText('whatsapp') !== null;

  const phoneChannelChosen =
    Boolean(phone.trim()) && (marketingSms || marketingWhatsApp);

  const phoneNeedsCountryCode =
    marketingReady &&
    phoneChannelChosen &&
    normalizeMarketingPhone(phone) === null;

  async function submit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError('');
    setReference('');

    if (
      !travelDate ||
      !name.trim() ||
      (!email.trim() && !phone.trim())
    ) {
      setError(l.required);
      return;
    }

    // Checked before sending so the Turnstile token is not spent on it.
    if (phoneNeedsCountryCode) {
      setError(l.marketingNeedsPhone);
      return;
    }

    if (!token) {
      setError(l.security);
      return;
    }

    const payload: Record<string, unknown> = {
      slug,
      tier,
      adults,
      singleRooms,
      travelDate,
      name,
      email,
      phone,
      notes,
      turnstileToken: token,
      website: bot,
      locale: lang,
    };

    // Never send marketing choices until the server
    // has explicitly enabled consent storage.
    if (marketingReady) {
      payload.marketingConsent = {
        email: Boolean(email.trim()) && marketingEmail,
        sms: Boolean(phone.trim()) && marketingSms,
        whatsapp:
          Boolean(phone.trim()) && marketingWhatsApp,
        version: options.marketingConsentVersion,
      };
    }

    setBusy(true);

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      let result: {reference?: unknown; error?: unknown} | null = null;

      try {
        result = await response.json();
      } catch {
        result = null;
      }

      if (
        !response.ok ||
        !result ||
        typeof result.reference !== 'string'
      ) {
        setError(
          localizeServerError(l, result?.error, response.status)
        );
        return;
      }

      setReference(result.reference);
    } catch {
      setError(l.fail);
    } finally {
      setBusy(false);
      setToken('');

      const widgetId = widgetIdRef.current;

      if (widgetId) {
        window.turnstile?.reset?.(widgetId);
      }
    }
  }

  return (
    <section
      className="enquiry-form-section"
      aria-label={l.title}
    >
      <h4>{l.title}</h4>
      <p>{l.subtitle}</p>

      {reference ? (
        <p
          className="form-notice success"
          role="status"
        >
          {l.sent}
          <strong>{reference}</strong>
        </p>
      ) : (
        <form
          onSubmit={submit}
          className="booking-form"
        >
          <label>
            {l.name}
            <input
              required
              autoComplete="name"
              maxLength={140}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
              }}
            />
          </label>

          <label>
            {l.email}
            <input
              type="email"
              autoComplete="email"
              maxLength={160}
              value={email}
              onChange={(e) => {
                const value = e.target.value;
                setEmail(value);

                if (!value.trim()) {
                  setMarketingEmail(false);
                }
              }}
            />
          </label>

          <label>
            {l.phone}
            <input
              type="tel"
              autoComplete="tel"
              maxLength={30}
              value={phone}
              onChange={(e) => {
                const value = e.target.value;
                setPhone(value);

                if (!value.trim()) {
                  setMarketingSms(false);
                  setMarketingWhatsApp(false);
                }
              }}
            />
          </label>

          <label>
            {l.notes}
            <textarea
              maxLength={600}
              rows={3}
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
              }}
            />
          </label>

          <div
            className="sr-only"
            aria-hidden="true"
          >
            <label>
              Website
              <input
                value={bot}
                tabIndex={-1}
                onChange={(e) => {
                  setBot(e.target.value);
                }}
                autoComplete="off"
              />
            </label>
          </div>

          {/* Privacy information is not a consent checkbox. */}
          <p
            style={{
              fontSize: '13px',
              lineHeight: 1.7,
              color: '#526760',
              margin: '8px 0 14px',
            }}
          >
            {l.privacyBefore}{' '}
            <a
              href={privacyUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: '#a47a46',
                textDecoration: 'underline',
              }}
            >
              {l.privacy}
            </a>{' '}
            {l.privacyAfter}
          </p>

          {/* Hidden until backend consent storage is ready. */}
          {marketingReady && (
            <fieldset
              style={{
                border: 0,
                padding: 0,
                margin: '12px 0',
                minWidth: 0,
              }}
            >
              <legend
                style={{
                  color: '#123c34',
                  fontSize: '15px',
                  fontWeight: 600,
                  marginBottom: '8px',
                }}
              >
                {l.marketingTitle}
              </legend>

              <p
                style={{
                  color: '#526760',
                  fontSize: '13px',
                  lineHeight: 1.7,
                  marginBottom: '12px',
                }}
              >
                {l.marketingInfo}
              </p>

              <label className="form-check">
                <input
                  type="checkbox"
                  disabled={!email.trim()}
                  checked={
                    Boolean(email.trim()) &&
                    marketingEmail
                  }
                  onChange={(e) => {
                    setMarketingEmail(e.target.checked);
                  }}
                />
                <span>{consentText('email')}</span>
              </label>

              <label className="form-check">
                <input
                  type="checkbox"
                  disabled={!phone.trim()}
                  checked={
                    Boolean(phone.trim()) &&
                    marketingSms
                  }
                  onChange={(e) => {
                    setMarketingSms(e.target.checked);
                  }}
                />
                <span>{consentText('sms')}</span>
              </label>

              <label className="form-check">
                <input
                  type="checkbox"
                  disabled={!phone.trim()}
                  checked={
                    Boolean(phone.trim()) &&
                    marketingWhatsApp
                  }
                  onChange={(e) => {
                    setMarketingWhatsApp(
                      e.target.checked
                    );
                  }}
                />
                <span>{consentText('whatsapp')}</span>
              </label>

              {phoneNeedsCountryCode && (
                <p
                  className="form-notice"
                  role="status"
                >
                  {l.phoneHint}
                </p>
              )}
            </fieldset>
          )}

          <div
            ref={widgetRef}
            className="turnstile-container"
            aria-label="Security verification"
          />

          {error && (
            <p
              className="form-notice"
              role="alert"
            >
              {error}
            </p>
          )}

          <button
            className="btn btn-gold full-btn"
            type="submit"
            disabled={busy || !token}
          >
            {busy ? l.loading : l.submit}
          </button>
        </form>
      )}
    </section>
  );
}
