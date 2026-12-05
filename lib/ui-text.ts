import type {Lang} from './catalog';

type Text = Record<Lang, string>;

/** Interface text for the storefront design (header, home, cards, footer). */
export const ui = {
  navHome: {tr: 'Ana Sayfa', en: 'Home', ru: 'Главная'},
  navBalloon: {tr: 'Balon Turları', en: 'Balloon Flights', ru: 'Полёты на шаре'},
  navDayTours: {tr: 'Günlük Turlar', en: 'Day Tours', ru: 'Однодневные туры'},
  navActivities: {tr: 'Aktiviteler', en: 'Activities', ru: 'Активности'},
  navPackages: {tr: 'Tur Paketleri', en: 'Tour Packages', ru: 'Турпакеты'},
  navAllTours: {tr: 'Tüm Turlar', en: 'All Tours', ru: 'Все туры'},
  navContact: {tr: 'İletişim', en: 'Contact', ru: 'Контакты'},
  menu: {tr: 'Menü', en: 'Menu', ru: 'Меню'},
  close: {tr: 'Kapat', en: 'Close', ru: 'Закрыть'},

  heroEyebrow: {tr: 'Kapadokya · Göreme', en: 'Cappadocia · Göreme', ru: 'Каппадокия · Гёреме'},
  heroTitle: {
    tr: 'Kapadokya’yı gökyüzünden ve vadilerinden keşfedin',
    en: 'Discover Cappadocia from the sky and its valleys',
    ru: 'Откройте Каппадокию с неба и из её долин',
  },
  heroSub: {
    tr: 'Balon uçuşları, günlük turlar ve yerel deneyimler — Göreme’deki lisanslı seyahat acentanızdan.',
    en: 'Balloon flights, day tours and local experiences — from your licensed travel agency in Göreme.',
    ru: 'Полёты на шаре, однодневные туры и местные впечатления — от лицензированного агентства в Гёреме.',
  },
  searchWhat: {tr: 'Ne yapmak istersiniz?', en: 'What would you like to do?', ru: 'Чем хотите заняться?'},
  searchAll: {tr: 'Tüm deneyimler', en: 'All experiences', ru: 'Все впечатления'},
  searchDate: {tr: 'Tarih', en: 'Date', ru: 'Дата'},
  searchGuests: {tr: 'Kişi', en: 'Guests', ru: 'Гости'},
  searchButton: {tr: 'Turları Bul', en: 'Find Tours', ru: 'Найти туры'},

  uspLicensed: {tr: 'Lisanslı yerel acenta', en: 'Licensed local agency', ru: 'Лицензированное местное агентство'},
  uspLicensedText: {tr: 'A Grubu Seyahat Acentası, Belge No: 2489', en: 'Group A travel agency, licence no. 2489', ru: 'Агентство группы A, лицензия № 2489'},
  uspPickup: {tr: 'Otelden alış', en: 'Hotel pick-up', ru: 'Трансфер из отеля'},
  uspPickupText: {tr: 'Günlük turlarda otelinizden alıp bırakıyoruz', en: 'Pick-up and drop-off on our day tours', ru: 'Забираем и привозим в отель на однодневных турах'},
  uspNoFees: {tr: 'Rezervasyon ücreti yok', en: 'No booking fees', ru: 'Без комиссии за бронь'},
  uspNoFeesText: {tr: 'Online ödeme yok; ödeme teyitten sonra', en: 'No online payment; you pay after we confirm', ru: 'Без онлайн-оплаты; оплата после подтверждения'},
  uspSupport: {tr: 'WhatsApp destek', en: 'WhatsApp support', ru: 'Поддержка в WhatsApp'},
  uspSupportText: {tr: 'Sorularınız için doğrudan WhatsApp hattımız', en: 'Reach our team directly on WhatsApp', ru: 'Пишите нашей команде напрямую в WhatsApp'},

  railBalloonTitle: {tr: 'Sıcak Hava Balonu Uçuşları', en: 'Hot Air Balloon Flights', ru: 'Полёты на воздушном шаре'},
  railBalloonLead: {tr: 'Gün doğumunda peri bacalarının üzerinde unutulmaz bir uçuş.', en: 'An unforgettable sunrise flight above the fairy chimneys.', ru: 'Незабываемый полёт на рассвете над «сказочными дымоходами».'},
  railDayTitle: {tr: 'Kapadokya Günlük Turları', en: 'Cappadocia Day Tours', ru: 'Однодневные туры по Каппадокии'},
  railDayLead: {tr: 'Rehberli, öğle yemekli ve otelden alışlı tam gün turlar.', en: 'Guided full-day tours with lunch and hotel pick-up.', ru: 'Туры на целый день с гидом, обедом и трансфером.'},
  railActivityTitle: {tr: 'Aktiviteler ve Deneyimler', en: 'Activities & Experiences', ru: 'Активности и впечатления'},
  railActivityLead: {tr: 'ATV, at turu, hamam, çömlek ve Türk gecesi.', en: 'ATV, horse riding, hammam, pottery and Turkish night.', ru: 'Квадроциклы, конные прогулки, хаммам, гончарство и турецкая ночь.'},
  railPackageTitle: {tr: 'Türkiye Tur Paketleri', en: 'Turkey Tour Packages', ru: 'Турпакеты по Турции'},
  railPackageLead: {tr: 'İstanbul çıkışlı Kapadokya, Efes ve Pamukkale programları.', en: 'Cappadocia, Ephesus and Pamukkale programmes from Istanbul.', ru: 'Программы по Каппадокии, Эфесу и Памуккале из Стамбула.'},
  seeAll: {tr: 'Tümünü gör', en: 'See all', ru: 'Смотреть все'},

  from: {tr: 'Başlangıç', en: 'From', ru: 'От'},
  perPerson: {tr: '/ kişi', en: '/ person', ru: '/ чел.'},
  priceOnRequest: {tr: 'Fiyat için sorun', en: 'Price on request', ru: 'Цена по запросу'},
  viewDetails: {tr: 'İncele', en: 'View details', ru: 'Подробнее'},
  day: {tr: 'gün', en: 'day', ru: 'дн.'},
  days: {tr: 'gün', en: 'days', ru: 'дн.'},
  badgeBalloon: {tr: 'Balon', en: 'Balloon', ru: 'Шар'},
  badgeDayTour: {tr: 'Günlük Tur', en: 'Day Tour', ru: 'Однодневный'},
  badgeActivity: {tr: 'Aktivite', en: 'Activity', ru: 'Активность'},
  badgePackage: {tr: 'Paket Tur', en: 'Package', ru: 'Пакет'},
  badgeIdea: {tr: 'Tur Fikri', en: 'Tour Idea', ru: 'Идея тура'},

  whyEyebrow: {tr: 'Neden biz?', en: 'Why book with us?', ru: 'Почему мы?'},
  whyTitle: {tr: 'Kapadokya’da yaşayan bir ekip, size özel bir plan', en: 'A team that lives in Cappadocia, a plan made for you', ru: 'Команда, живущая в Каппадокии, и план специально для вас'},
  whyBody: {
    tr: 'Göreme’deki ofisimizden balon, tur ve aktivitelerinizi tek yerden planlıyoruz. Tarihinizi ve kişi sayısını iletin; müsaitliği ve güncel fiyatı teyit edip size dönelim.',
    en: 'From our office in Göreme we plan your balloon flight, tours and activities in one place. Send us your date and group size; we confirm availability and the current price.',
    ru: 'Из нашего офиса в Гёреме мы планируем полёт на шаре, туры и активности в одном месте. Сообщите дату и количество гостей — мы подтвердим наличие мест и цену.',
  },
  whyPoint1: {tr: 'Balon, tur ve transfer tek rezervasyonda', en: 'Balloon, tours and transfers in one booking', ru: 'Шар, туры и трансферы в одном бронировании'},
  whyPoint2: {tr: 'Rezervasyon teyidi e-posta ile', en: 'Booking confirmation by e-mail', ru: 'Подтверждение бронирования по e-mail'},
  whyPoint3: {tr: 'Fiyat ve müsaitlik rezervasyondan önce teyit edilir', en: 'Price and availability confirmed before you book', ru: 'Цена и наличие мест подтверждаются до бронирования'},
  ctaTitle: {tr: 'Kapadokya planınızı birlikte yapalım', en: 'Let’s plan your Cappadocia trip together', ru: 'Давайте спланируем вашу поездку вместе'},
  ctaBody: {tr: 'Tarihinizi ve kişi sayısını yazın, size uygun seçenekleri gönderelim.', en: 'Tell us your dates and group size and we will send you the best options.', ru: 'Напишите даты и число гостей — мы пришлём подходящие варианты.'},
  ctaButton: {tr: 'WhatsApp’tan yazın', en: 'Message us on WhatsApp', ru: 'Написать в WhatsApp'},

  footerAbout: {
    tr: 'Kapadokya’da balon uçuşları, günlük turlar ve aktiviteler. Cappadocia Deluxe Turizm Ticaret Ltd. Şti. tarafından işletilir.',
    en: 'Balloon flights, day tours and activities in Cappadocia. Operated by Cappadocia Deluxe Turizm Ticaret Ltd. Şti.',
    ru: 'Полёты на шаре, однодневные туры и активности в Каппадокии. Оператор — Cappadocia Deluxe Turizm Ticaret Ltd. Şti.',
  },
  footerTours: {tr: 'Turlar', en: 'Tours', ru: 'Туры'},
  footerCompany: {tr: 'Kurumsal', en: 'Company', ru: 'Компания'},
  footerContact: {tr: 'İletişim', en: 'Contact', ru: 'Контакты'},
  footerPrivacy: {tr: 'KVKK Aydınlatma Metni', en: 'Privacy Notice', ru: 'Политика конфиденциальности'},
  footerAgencies: {tr: 'Acenteler İçin', en: 'For Agencies', ru: 'Для агентств'},
  footerLicence: {tr: 'A Grubu Seyahat Acentası · Belge No: 2489', en: 'Group A Travel Agency · Licence No. 2489', ru: 'Турагентство группы A · Лицензия № 2489'},
  footerRights: {tr: 'Tüm hakları saklıdır.', en: 'All rights reserved.', ru: 'Все права защищены.'},

  mobileHome: {tr: 'Ana Sayfa', en: 'Home', ru: 'Главная'},
  mobileTours: {tr: 'Turlar', en: 'Tours', ru: 'Туры'},
  mobileCall: {tr: 'Ara', en: 'Call', ru: 'Звонок'},
  mobileEmail: {tr: 'E-posta', en: 'Email', ru: 'Почта'},

  detailHighlights: {tr: 'Öne çıkanlar', en: 'Highlights', ru: 'Основное'},
  detailIncluded: {tr: 'Fiyata dahil olanlar', en: 'What’s included', ru: 'Что включено'},
  detailIncludedPending: {
    tr: 'Dahil olan hizmetler seçtiğiniz pakete göre değişir; rezervasyon teyidinde yazılı olarak bildirilir.',
    en: 'Inclusions depend on the package you choose and are confirmed in writing with your booking.',
    ru: 'Состав услуг зависит от выбранного пакета и подтверждается письменно при бронировании.',
  },
  detailAvailability: {tr: 'Müsaitlik', en: 'Availability', ru: 'Доступность'},
  detailDuration: {tr: 'Süre', en: 'Duration', ru: 'Длительность'},
  detailLocation: {tr: 'Konum', en: 'Location', ru: 'Место'},
  detailPriceNote: {
    tr: 'Fiyat ve müsaitlik rezervasyon öncesinde teyit edilir. Online ödeme alınmaz.',
    en: 'Price and availability are confirmed before booking. No online payment is taken.',
    ru: 'Цена и наличие мест подтверждаются до бронирования. Онлайн-оплата не взимается.',
  },
  detailAsk: {tr: 'Sorunuz mu var?', en: 'Have a question?', ru: 'Есть вопрос?'},
  detailName: {tr: 'Adınız', en: 'Your name', ru: 'Ваше имя'},
  detailNotes: {tr: 'Notunuz (otel, saat tercihi vb.)', en: 'Notes (hotel, preferred time, etc.)', ru: 'Примечания (отель, время и т. п.)'},
  detailWhatsApp: {tr: 'WhatsApp’tan müsaitlik sor', en: 'Ask availability on WhatsApp', ru: 'Узнать наличие в WhatsApp'},

  listTitle: {tr: 'Kapadokya Turları ve Aktiviteleri', en: 'Cappadocia Tours & Activities', ru: 'Туры и активности в Каппадокии'},
  listLead: {
    tr: 'Balon uçuşu, günlük tur veya aktivite seçin; tarihinizi iletin, müsaitliği ve fiyatı teyit edelim.',
    en: 'Choose a balloon flight, day tour or activity; send us your date and we confirm availability and price.',
    ru: 'Выберите полёт на шаре, тур или активность; сообщите дату — мы подтвердим наличие мест и цену.',
  },
  listSearch: {tr: 'Ara', en: 'Search', ru: 'Поиск'},
  listResults: {tr: 'sonuç', en: 'results', ru: 'результатов'},
  listEmpty: {tr: 'Bu filtrelere uyan tur bulunamadı.', en: 'No tours match these filters.', ru: 'Туров по этим фильтрам не найдено.'},
  listIdeas: {tr: 'Tur Fikirleri', en: 'Tour Ideas', ru: 'Идеи туров'},
  listNote: {
    tr: 'Fiyatlar kişi başı başlangıç fiyatlarıdır; kesin fiyat ve müsaitlik tarihinize göre teyit edilir. Tur fikirleri yalnızca teklif talebi içindir.',
    en: 'Prices are starting prices per person; the final price and availability are confirmed for your date. Tour ideas are for quote requests only.',
    ru: 'Цены указаны «от» за человека; итоговая цена и наличие мест подтверждаются на вашу дату. Идеи туров — только для запроса предложения.',
  },
  related: {tr: 'Bunları da beğenebilirsiniz', en: 'You may also like', ru: 'Вам также может понравиться'},
} satisfies Record<string, Text>;

export type UiKey = keyof typeof ui;
export function t(lang: Lang, key: UiKey): string {
  return ui[key][lang] ?? ui[key].en;
}
