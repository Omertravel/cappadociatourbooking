# cappadociatourbooking.com — v0.5 (Cloudflare deployment-prep)

**Marka:** cappadociatourbooking  
**Domain:** cappadociatourbooking.com (Isimtescil). Domain baglanmadi, DNS degistirilmedi.  
**Telefon / WhatsApp:** +90 537 367 80 67 / https://wa.me/905373678067  
**E-posta:** Henuz yok; sistem tarafindan uydurulmadi.  
**Logo:** Tipografik.  
**Hedef stack:** React 19 + Vinext/Vite 8 + Tailwind 4 + Cloudflare Workers + D1.

## Bu surumde yeni

- Resmî Vinext belgelerini esas alan `cloudflare.config.ts`, Cloudflare Vite pluginli `vite.config.ts`, build/deploy komutlari.
- D1, Cloudflare Access ve Turnstile ayarlari icin varsayilan KAPALI baslangic; gizli anahtarlarin kaynak kodda tutulmamasi.
- `GET /api/health` rotasi (musteri verisi aciga cikarmadan uygulama durumunu goruntuler).
- `npm run preflight` (statik hazirlik kontrolu) ve `npm run smoke -- https://worker...` (deployment sonrasi **okuma amacli** test).
- `DEPLOYMENT.md`: Cloudflare kurulumu, gizli anahtarlar, KVKK onayi, yeni D1 migration, Isimtescil DNS, test ve canli satis kapilari.

## Onceki surumden korunanlar

- 41 katalog girdisi: 4 ayrintili PDF ornek turu + 37 referans-tur fikri; sadece teklif amacli.
- PDF fiyat tablosu (12 satir) / Economic, Comfort, High; oda farklari; fiyatlar tedarikci ve guncellik teyidine muhtac.
- TR/EN/RU taslak arayuz, tur listesi, filtreleme, detay ve WhatsApp teklif kanali.
- D1 teklif API kodu, erisim JWT'sini dogrulayan admin API ve yonetim paneli.
- Offline demo: `cappadociatourbooking-preview.html` (v0.4 tasarim gorunumu; gercek musteri kaydi yok).

## Bu surumde bilerek yapilmayanlar

- **Cloudflare hesabina kod gonderilmedi, canli Worker kurulmadı, domain baglanmadi.**
- Uretim derlemesi npm ag erisimi olmadigi icin bu sandbox'ta tamamlanamadi.
- Cloudflare D1 migration gercek ortamda uygulanmadi; panel demo kayit kullaniyor.
- Gercek musteri bilgisi toplama, mail bildirimleri, odeme ve kesin rezervasyon KAPALI.
- Alim/satis fiyatlari ticari olarak onaylanmadi; referans sitenin stok/fiyat/yorum veya fotograflari kopyalanmadi.
- `robots.index=false`: site ticari yayin onayi gelene kadar arama motoru indeksine acik degil.

## Test ve acilis rehberi

```bash
npm install
npm test
npm run preflight
npm run build
# Gercek Cloudflare hesabinda kimlik dogrulamasi:
npx cf auth login
npm run deploy
# Yayin URL'sini aldiktan sonra:
npm run smoke -- https://<your-worker>.workers.dev
```

Bu komutlarin canli ortamdaki basarisi **henuz dogrulanmadi**. Bak: [DEPLOYMENT.md](DEPLOYMENT.md).

Kaynaklar:
- https://vinext.dev/docs/deploying/cloudflare
- https://developers.cloudflare.com/cf/projects/cloudflare-config/
- https://developers.cloudflare.com/workers/configuration/routing/custom-domains/
