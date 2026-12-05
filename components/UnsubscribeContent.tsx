'use client';

import {useEffect, useState} from 'react';
import {useLanguage} from './LanguageProvider';

type Channel = 'email' | 'sms' | 'whatsapp';
type Info = {valid: boolean; channel?: Channel; destination?: string};
type Phase = 'loading' | 'ready' | 'invalid' | 'unavailable' | 'saving' | 'done' | 'error';

const copy = {
  tr: {
    eyebrow: 'İLETİŞİM TERCİHLERİ',
    title: 'Kampanya mesajlarından çık',
    intro: 'Aşağıdaki kanal için kampanya, indirim ve özel teklif mesajları almayı durdurabilirsiniz. Teklif ve rezervasyonunuzla ilgili zorunlu bilgilendirmeler bundan etkilenmez.',
    channels: {email: 'E-posta', sms: 'SMS', whatsapp: 'WhatsApp'},
    target: 'Kanal',
    confirm: 'Kampanya mesajlarını durdur',
    saving: 'Kaydediliyor...',
    loading: 'Bağlantı kontrol ediliyor...',
    done: 'Tercihiniz kaydedildi. Bu kanaldan artık kampanya mesajı gönderilmeyecek.',
    already: 'Bu kanal için kampanya mesajları zaten durdurulmuş.',
    invalid: 'Bu bağlantı geçersiz veya eksik. Lütfen mesajdaki bağlantıyı tam olarak açın ya da bizimle iletişime geçin.',
    unavailable: 'Bu işlem şu anda yapılamıyor. Lütfen info@cappadociatourbooking.com adresine yazın.',
    error: 'Tercihiniz kaydedilemedi. Lütfen tekrar deneyin veya info@cappadociatourbooking.com adresine yazın.',
  },
  en: {
    eyebrow: 'COMMUNICATION PREFERENCES',
    title: 'Unsubscribe from marketing messages',
    intro: 'You can stop receiving campaigns, discount codes and special offers on the channel below. Necessary messages about your quote or booking are not affected.',
    channels: {email: 'Email', sms: 'SMS', whatsapp: 'WhatsApp'},
    target: 'Channel',
    confirm: 'Stop marketing messages',
    saving: 'Saving...',
    loading: 'Checking the link...',
    done: 'Your preference has been saved. We will no longer send marketing messages on this channel.',
    already: 'Marketing messages on this channel are already stopped.',
    invalid: 'This link is invalid or incomplete. Please open the full link from the message or contact us.',
    unavailable: 'This is not available right now. Please email info@cappadociatourbooking.com.',
    error: 'We could not save your preference. Please try again or email info@cappadociatourbooking.com.',
  },
  ru: {
    eyebrow: 'НАСТРОЙКИ РАССЫЛОК',
    title: 'Отписаться от рекламных сообщений',
    intro: 'Вы можете отказаться от акций, промокодов и специальных предложений по указанному каналу. Обязательные сообщения о вашем запросе или бронировании продолжат приходить.',
    channels: {email: 'Эл. почта', sms: 'SMS', whatsapp: 'WhatsApp'},
    target: 'Канал',
    confirm: 'Отказаться от рассылки',
    saving: 'Сохранение...',
    loading: 'Проверяем ссылку...',
    done: 'Ваш выбор сохранён. Мы больше не будем отправлять рекламные сообщения по этому каналу.',
    already: 'Рекламные сообщения по этому каналу уже отключены.',
    invalid: 'Ссылка недействительна или неполная. Откройте полную ссылку из сообщения или свяжитесь с нами.',
    unavailable: 'Сейчас это недоступно. Напишите на info@cappadociatourbooking.com.',
    error: 'Не удалось сохранить выбор. Попробуйте ещё раз или напишите на info@cappadociatourbooking.com.',
  },
};

export function UnsubscribeContent() {
  const {lang} = useLanguage();
  const l = copy[lang];
  const [token, setToken] = useState('');
  const [info, setInfo] = useState<Info | null>(null);
  const [phase, setPhase] = useState<Phase>('loading');
  const [already, setAlready] = useState(false);

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('t') || '';
    setToken(t);
    if (!t) {
      setPhase('invalid');
      return;
    }
    let active = true;
    fetch(`/api/marketing/unsubscribe?t=${encodeURIComponent(t)}`, {cache: 'no-store'})
      .then(async (response) => {
        const data = (await response.json().catch(() => null)) as Info | null;
        if (!active) return;
        if (response.status === 503) setPhase('unavailable');
        else if (response.ok && data?.valid && data.channel) {
          setInfo(data);
          setPhase('ready');
        } else setPhase('invalid');
      })
      .catch(() => {
        if (active) setPhase('unavailable');
      });
    return () => {
      active = false;
    };
  }, []);

  async function confirm() {
    setPhase('saving');
    try {
      const response = await fetch('/api/marketing/unsubscribe', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({token, locale: lang}),
      });
      const data = (await response.json().catch(() => null)) as {ok?: boolean; alreadyWithdrawn?: boolean} | null;
      if (!response.ok || !data?.ok) {
        setPhase(response.status === 400 ? 'invalid' : 'error');
        return;
      }
      setAlready(data.alreadyWithdrawn === true);
      setPhase('done');
    } catch {
      setPhase('error');
    }
  }

  return (
    <main className="wrap inner-page">
      <div className="inner-heading">
        <span className="section-eyebrow">{l.eyebrow}</span>
        <h1>{l.title}</h1>
        <p>{l.intro}</p>
      </div>

      <section style={{maxWidth: 560, margin: '0 auto', textAlign: 'center'}} aria-live="polite">
        {phase === 'loading' && <p>{l.loading}</p>}

        {(phase === 'ready' || phase === 'saving') && info?.channel && (
          <>
            <p style={{color: '#526760', lineHeight: 1.8}}>
              <strong>{l.target}:</strong> {l.channels[info.channel]}
              {info.destination ? ` · ${info.destination}` : ''}
            </p>
            <button
              type="button"
              className="btn btn-gold"
              disabled={phase === 'saving'}
              onClick={() => void confirm()}
            >
              {phase === 'saving' ? l.saving : l.confirm}
            </button>
          </>
        )}

        {phase === 'done' && (
          <p className="form-notice success" role="status">
            {already ? l.already : l.done}
          </p>
        )}
        {phase === 'invalid' && <p className="form-notice" role="alert">{l.invalid}</p>}
        {phase === 'unavailable' && <p className="form-notice" role="alert">{l.unavailable}</p>}
        {phase === 'error' && <p className="form-notice" role="alert">{l.error}</p>}
      </section>
    </main>
  );
}
