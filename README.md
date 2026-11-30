# İstanbul Boğazı Trafik Bilgilendirme Paneli

KEGM Gemi Trafik Bilgi Sistemleri'nden İstanbul Boğazı verilerini alarak anlık gemi sayılarını ve kılavuzlu gemi sırasını gösteren React uygulamasıdır.

## Özellikler

- Kuzey-Güney ve Güney-Kuzey planlı/geçişe hazır gemi listeleri
- Toplam, kılavuzlu, kılavuzsuz ve gündüzcü gemi istatistikleri
- Gemi adı ve tipine göre arama
- Planlama ve gemi boyuna göre sıralama
- Türkeli ve Ahırkapı girişleri için kılavuzlu gemi sırası
- Mobil ve masaüstü uyumlu arayüz

Gündüzcü tespiti, KEGM tablosunda görülebilen gemi tipi, boy, kılavuz ve römorkör alanlarından hesaplanır. LNG gemileri, 150 metre ve üzeri LPG gemileri, 200 metre ve üzeri petrol/kimyasal/gaz/tanker gemileri, 250 metre ve üzeri tüm gemiler ile kılavuz veya refakat işaretli TUG/römorkörler gündüzcü kabul edilir.

## Yerel geliştirme

```bash
npm install
npm run dev
```

Uygulama varsayılan olarak `http://127.0.0.1:3000` adresinde açılır. Yerel Vite sunucusu `/api/fetchAllShipData` ve `/api/list` isteklerini KEGM'ye bağlar.

## Kontroller

```bash
npm run lint
npm run build
```

## Dağıtım

Proje, kök dizindeki `api/` fonksiyonları sayesinde ön yüz ve API birlikte Vercel'e dağıtılabilir. Ek bir API adresi veya ortam değişkeni tanımlamak gerekmez.

GitHub üzerinden yayınlamak için:

1. Vercel'de **Add New > Project** ekranını açın.
2. `kagantatlici/istanbul_gemi_trafik` deposunu içe aktarın.
3. Framework Preset olarak **Vite** seçili kalmalıdır.
4. Root Directory proje kökü, Build Command `npm run build`, Output Directory `dist` olmalıdır. Vercel bunları normalde otomatik algılar.
5. **Deploy** düğmesine basın.

Vercel, `api/fetchAllShipData.ts` ve `api/list.ts` dosyalarını sırasıyla `/api/fetchAllShipData` ve `/api/list` adreslerinde serverless fonksiyon olarak yayınlar. `.vercel`, `.env`, `dist`, `node_modules` ve TypeScript derleme önbellekleri GitHub'a gönderilmez.

## Veri kaynağı

Uygulama KEGM sorgularında İstanbul Boğazı için `Strait=I` değerini kullanır. Veri kaynağına erişilemezse veya KEGM tablo yapısı değişirse ekran boş liste göstermek yerine hata verir.
