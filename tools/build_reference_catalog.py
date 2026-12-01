import json
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
HOME='https://getturkiyetours.com/'
CAP='https://getturkiyetours.com/tours/cappadocia'

def item(slug, en, tr, ru, region, duration, route, highlights, *, hours=None, category='package', source=HOME, image=None, featured=False):
    image=image or ('cappadocia' if 'Cappadocia' in region else 'ephesus' if 'Ephesus' in region else 'pamukkale' if 'Pamukkale' in region else 'turkey')
    desc={
      'tr': f"{', '.join(highlights[:3])} çevresinde planlanabilecek {duration} günlük gezi. Program, kalkış tarihi ve hizmetler teyitle belirlenir.",
      'en': f"A {duration}-day route built around {', '.join(highlights[:3])}. Itinerary, departures and inclusions require confirmation.",
      'ru': f"Маршрут на {duration} дн. по направлениям: {', '.join(highlights[:3])}. Даты, программа и услуги требуют подтверждения."
    }
    if hours is not None:
      desc['tr']=f"{', '.join(highlights[:3])} çevresinde yaklaşık {hours} saatlik deneyim fikri. Hizmetler, süre ve müsaitlik teyide bağlıdır."
      desc['en']=f"An activity idea of about {hours} hours around {', '.join(highlights[:3])}. Duration, services and availability need confirmation."
      desc['ru']=f"Идея экскурсии продолжительностью около {hours} ч.: {', '.join(highlights[:3])}. Условия и доступность уточняются."
    return {'id':'ref-'+slug,'slug':slug,'title':{'tr':tr,'en':en,'ru':ru},'summary':desc,'durationDays':duration,'durationHours':hours,'destination':region,'route':route,'highlights':{'tr':highlights,'en':highlights,'ru':highlights},'image':'/assets/'+image+'.svg','category':category,'featured':featured,'status':'research_reference','sourceUrl':source,'sourceDescription':'Public tour listing used as product/route research only; not a supplier agreement.','verificationNotes':['Product idea based on public route/duration facts; no operator agreement exists.','No sales price, schedule, availability, inclusions, guide language or cancellation policy has been confirmed.','Do not reproduce source photography, reviews or original marketing copy.']}

rows=[
 item('cappadocia-red-tour','Cappadocia Red Route: Göreme, Paşabağ & Avanos','Kapadokya Kırmızı Tur: Göreme, Paşabağ ve Avanos','Красный маршрут Каппадокии: Гёреме, Пашабаг, Аванос','Cappadocia',1,['Göreme','Devrent','Paşabağ','Avanos'],['Göreme','Paşabağ','Avanos'],hours=6,category='day_tour',source=CAP,featured=True),
 item('cappadocia-green-tour','Cappadocia Green Route: Derinkuyu & Ihlara','Kapadokya Yeşil Tur: Derinkuyu ve Ihlara','Зелёный маршрут Каппадокии: Деринкую, Ихлара','Cappadocia',1,['Derinkuyu','Ihlara','Selime'],['Derinkuyu','Ihlara Vadisi','Selime'],hours=7,category='day_tour',source=CAP,featured=True),
 item('cappadocia-sunset-atv','Cappadocia Sunset ATV Ride','Kapadokya Gün Batımı ATV Turu','Квадроциклы на закате в Каппадокии','Cappadocia',1,['Red Valley','Rose Valley'],['Kızıl Vadi','Güllüdere','ATV'],hours=1,category='activity',source='https://getturkiyetours.com/tour/cappadocia-sunset-atv-quad-safari-red-rose-valley'),
 item('cappadocia-horseback','Cappadocia Horse Riding Experience','Kapadokya Atlı Vadi Gezisi','Конная прогулка по долинам Каппадокии','Cappadocia',1,['Cappadocia valleys'],['Vadiler','At binme','Gün doğumu veya gün batımı'],hours=1,category='activity',source=CAP),
 item('cappadocia-camel-safari','Cappadocia Camel Safari','Kapadokya Deve Safarisi','Прогулка на верблюдах в Каппадокии','Cappadocia',1,['Cappadocia valleys'],['Vadiler','Peri bacaları','Deve gezisi'],hours=1,category='activity',source=CAP),
 item('cappadocia-dervish','Cappadocia Whirling Dervish Ceremony','Kapadokya Semazen Gösterisi','Церемония кружащихся дервишей','Cappadocia',1,['Cappadocia'],['Sema töreni','Kültürel deneyim','Kapadokya'],hours=3,category='activity',source=CAP),
 item('cappadocia-turkish-night','Cappadocia Turkish Night Experience','Kapadokya Türk Gecesi','Турецкий вечер в Каппадокии','Cappadocia',1,['Cappadocia'],['Türk gecesi','Yerel danslar','Akşam eğlencesi'],hours=6,category='activity',source=CAP),
 item('cappadocia-balloon-viewing','Sunrise Balloon Watching in Cappadocia','Kapadokya Gün Doğumunda Balon İzleme','Наблюдение за шарами на рассвете','Cappadocia',1,['Göreme','Cappadocia'],['Gün doğumu','Balon manzarası','Panorama noktaları'],hours=3,category='activity',source=CAP),
 item('cappadocia-balloon-standard','Cappadocia Standard Sunrise Balloon Flight','Kapadokya Standart Balon Uçuşu','Стандартный полёт на шаре в Каппадокии','Cappadocia',1,['Göreme','Cappadocia'],['Balon uçuşu','Gün doğumu','Vadiler'],hours=1,category='activity',source=HOME,featured=True),
 item('cappadocia-balloon-comfort','Cappadocia Comfortable Balloon Flight','Kapadokya Konfor Balon Uçuşu','Комфортный полёт на шаре','Cappadocia',1,['Göreme','Cappadocia'],['Balon uçuşu','Konfor kategorisi','Vadiler'],hours=1,category='activity',source=HOME),
 item('cappadocia-balloon-premium','Cappadocia Premium Balloon Flight','Kapadokya Premium Balon Uçuşu','Премиальный полёт на шаре','Cappadocia',1,['Göreme','Cappadocia'],['Balon uçuşu','Premium kategori','Gün doğumu'],hours=1,category='activity',source=HOME),
 item('cappadocia-balloon-photo','Cappadocia Balloon Viewpoint Photography','Kapadokya Balon Manzaralı Fotoğraf Çekimi','Фотосессия на фоне воздушных шаров','Cappadocia',1,['Göreme','Cappadocia'],['Fotoğraf çekimi','Balon manzarası','Gün doğumu'],hours=3,category='activity',source=HOME),
 item('cappadocia-3-day-flights','Three Days in Cappadocia from Istanbul','İstanbul Çıkışlı 3 Gün Kapadokya','Трёхдневный тур по Каппадокии из Стамбула','Cappadocia',3,['Istanbul','Cappadocia','Istanbul'],['Göreme','Vadiler','İstanbul çıkışlı uçuş'],source=HOME,featured=True),
 item('cappadocia-eight-day-adventure','Eight-Day Cappadocia Adventure','8 Gün Kapadokya Deneyimi','Восемь дней приключений в Каппадокии','Cappadocia',8,['Cappadocia'],['Mağara otelleri','Vadiler','Aktiviteler'],source=HOME),
 item('istanbul-cappadocia-5-days','Istanbul & Cappadocia in Five Days','5 Gün İstanbul ve Kapadokya','Стамбул и Каппадокия за 5 дней','Istanbul & Cappadocia',5,['Istanbul','Cappadocia'],['İstanbul tarihi yarımada','Kapadokya vadileri','Boğaz'],source=HOME,featured=True),
 item('istanbul-cappadocia-6-days','Istanbul & Cappadocia in Six Days','6 Gün İstanbul ve Kapadokya','Стамбул и Каппадокия за 6 дней','Istanbul & Cappadocia',6,['Istanbul','Cappadocia'],['İstanbul','Kapadokya','Bölgesel geziler'],source=HOME),
 item('istanbul-cappadocia-10-days','Istanbul & Cappadocia in Ten Days','10 Gün İstanbul ve Kapadokya','Стамбул и Каппадокия за 10 дней','Istanbul & Cappadocia',10,['Istanbul','Cappadocia'],['İstanbul','Kapadokya','Kültür turu'],source=HOME),
 item('turkey-highlights-8-days','Eight-Day Classic Turkey Highlights','8 Günlük Klasik Türkiye Rotası','Классическая Турция за 8 дней','Türkiye Highlights',8,['Istanbul','Cappadocia','Ephesus','Pamukkale'],['İstanbul','Kapadokya','Efes ve Pamukkale'],source=HOME,featured=True),
 item('turkey-highlights-10-days','Ten-Day Classic Turkey Circuit','10 Günlük Türkiye Kültür Turu','Культурный тур по Турции на 10 дней','Türkiye Highlights',10,['Istanbul','Cappadocia','Ephesus','Pamukkale'],['İstanbul','Kapadokya','Efes ve Pamukkale'],source=HOME),
 item('turkey-antalya-15-days','Fifteen-Day Turkey & Antalya Route','15 Gün Türkiye ve Antalya Rotası','Турция и Анталья за 15 дней','Türkiye Highlights',15,['Istanbul','Cappadocia','Ephesus','Pamukkale','Antalya'],['İstanbul','Kapadokya','Antalya kıyıları'],source=HOME),
 item('istanbul-antalya-8-days','Eight Days in Istanbul & Antalya','8 Gün İstanbul ve Antalya','Стамбул и Анталья за 8 дней','Istanbul & Antalya',8,['Istanbul','Antalya'],['İstanbul','Antalya Kaleiçi','Akdeniz kıyıları'],source=HOME),
 item('istanbul-city-break-3-days','Istanbul Three-Day City Break','3 Günlük İstanbul Şehir Gezisi','Три дня в Стамбуле','Istanbul',3,['Istanbul'],['Tarihi yarımada','İstanbul','Şehir turu'],source=HOME),
 item('bosphorus-dinner-cruise','Bosphorus Evening Dinner Cruise','Boğazda Akşam Yemeği ve Tekne Gezisi','Вечерний круиз с ужином по Босфору','Istanbul',1,['Istanbul','Bosphorus'],['Boğaz','Akşam yemeği','Tekne'],hours=4,category='activity',source='https://getturkiyetours.com/tour/bosphorus-dinner-cruise'),
 item('bosphorus-morning-cruise','Istanbul Morning Bosphorus Cruise','İstanbul Sabah Boğaz Turu','Утренний круиз по Босфору','Istanbul',1,['Istanbul','Bosphorus'],['Boğaz','Tekne turu','İstanbul'],hours=4,category='day_tour',source='https://getturkiyetours.com/tour/bosphorus-boat-cruise-tour'),
 item('ephesus-izmir-airport-day','Ephesus Day Tour from Izmir Airport','İzmir Havalimanı Çıkışlı Efes Turu','Экскурсия в Эфес из аэропорта Измира','Ephesus',1,['Izmir','Ephesus'],['Efes Antik Kenti','Meryem Ana Evi','Artemis Tapınağı'],hours=13,category='day_tour',source=HOME),
 item('ephesus-izmir-day','Ephesus Day Tour from Izmir','İzmir Çıkışlı Efes Günübirlik Turu','Однодневный тур в Эфес из Измира','Ephesus',1,['Izmir','Ephesus'],['Efes Antik Kenti','Meryem Ana Evi','Artemis Tapınağı'],hours=10,category='day_tour',source=HOME),
 item('ephesus-kusadasi-day','Ephesus Day Tour from Kusadasi','Kuşadası Çıkışlı Efes Turu','Эфес из Кушадасы','Ephesus',1,['Kusadasi','Ephesus'],['Efes','Meryem Ana Evi','Artemis Tapınağı'],hours=8,category='day_tour',source=HOME),
 item('ephesus-private','Private Ephesus Experience','Özel Rehberli Efes Turu','Индивидуальная экскурсия в Эфес','Ephesus',1,['Kusadasi','Ephesus'],['Efes','Celsus Kütüphanesi','Meryem Ana Evi'],hours=7,category='day_tour',source=HOME),
 item('ephesus-sirince-port','Ephesus & Sirince Private Shore Day','Efes ve Şirince Özel Liman Turu','Эфес и Шириндже: экскурсия из порта','Ephesus',1,['Kusadasi','Ephesus','Sirince'],['Efes','Şirince','Kuşadası'],hours=9,category='day_tour',source=HOME),
 item('pamukkale-private-kusadasi','Private Pamukkale & Hierapolis from Kusadasi','Kuşadası Çıkışlı Özel Pamukkale Turu','Индивидуальная экскурсия в Памуккале из Кушадасы','Pamukkale',1,['Kusadasi','Pamukkale'],['Pamukkale','Hierapolis','Travertenler'],hours=11,category='day_tour',source=HOME),
 item('pamukkale-ephesus-2-days','Two Days: Pamukkale then Ephesus','2 Gün Pamukkale ve Efes Rotası','Два дня: Памуккале и Эфес','Pamukkale & Ephesus',2,['Istanbul','Pamukkale','Ephesus','Istanbul'],['Pamukkale','Efes','İstanbul çıkışlı rota'],source=HOME),
 item('istanbul-ephesus-pamukkale-6-days','Six Days: Istanbul, Ephesus & Pamukkale','6 Gün İstanbul, Efes ve Pamukkale','6 дней: Стамбул, Эфес и Памуккале','Türkiye Highlights',6,['Istanbul','Ephesus','Pamukkale'],['İstanbul','Efes','Pamukkale'],source=HOME),
 item('istanbul-cappadocia-antalya-7-days','Seven Days: Istanbul, Cappadocia & Antalya','7 Gün İstanbul, Kapadokya ve Antalya','7 дней: Стамбул, Каппадокия и Анталья','Türkiye Highlights',7,['Istanbul','Cappadocia','Antalya'],['İstanbul','Kapadokya','Antalya'],source=HOME),
 item('turkey-coast-6-days','Six-Day Turkish Coast Route','6 Gün Ege ve Akdeniz Kıyıları','6 дней по турецкому побережью','Turkish Coast',6,['Istanbul','Bodrum','Fethiye','Antalya'],['Bodrum','Fethiye','Antalya'],source=HOME),
 item('turkey-gulet-7-days','Seven-Day Turkey Route with Gulet Cruise','Gulet Gezili 7 Gün Türkiye Rotası','7 дней по Турции с круизом на гулете','Turkish Coast',7,['Istanbul','Cappadocia','Pamukkale','Fethiye'],['Kapadokya','Pamukkale','Fethiye gulet'],source=HOME),
 item('antalya-ephesus-pamukkale-4-days','Four Days: Antalya, Ephesus & Pamukkale','4 Gün Antalya, Efes ve Pamukkale','4 дня: Анталья, Эфес и Памуккале','Türkiye Highlights',4,['Istanbul','Antalya','Ephesus','Pamukkale'],['Antalya','Efes','Pamukkale'],source=HOME),
 item('antalya-pamukkale-kusadasi-day','Antalya to Kusadasi via Pamukkale','Antalya–Pamukkale–Kuşadası Günübirlik Rota','Анталья — Памуккале — Кушадасы за день','Pamukkale',1,['Antalya','Pamukkale','Kusadasi'],['Antalya','Pamukkale','Kuşadası'],hours=14,category='day_tour',source=HOME),
]

assert len(rows)==37, len(rows)
assert len({r['slug'] for r in rows})==len(rows)
(ROOT/'data/reference-tours.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('wrote',len(rows),'reference product ideas')
