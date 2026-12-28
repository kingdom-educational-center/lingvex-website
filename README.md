# Lingvex — tarjima agentligi sayti

Oddiy statik sayt: HTML, CSS va JavaScript. Build qadami va tashqi JS kutubxonalar yoʻq.

## Lokal ishga tushirish

```bash
python3 -m http.server 8000
# brauzerda: http://localhost:8000   (til: ?lang=ru yoki ?lang=en)
```

## Fayllar

```
index.html              sahifa tuzilishi va SEO teglari
assets/css/style.css    dizayn (tokenlar fayl boshida; bitta yorugʻ mavzu)
assets/js/config.js     kontaktlar, narxlar, tillar, statistika, sharhlar, LEAD_ENDPOINT
assets/js/i18n.js       barcha matnlar (uz / ru / en)
assets/js/main.js       chizish, til almashtirish, kalkulyator, forma, JSON-LD
assets/fonts/           Onest (woff2)
assets/img/             logo.svg, logo-dark.svg, favicon.svg
robots.txt, sitemap.xml domen aniqlangach tahrirlang
```

## Maʼlumotlarni tahrirlash (`assets/js/config.js`)

- **Kontaktlar**: `contacts`, `address`, `landmark`, `hours`, `mapUrl`, `googleMapUrl`. Boʻsh qiymat saytda koʻrsatilmaydi. Telegram kiritilsa (`telegramBot` ustun), buyurtma tugmalari Telegramga olib boradi; boʻsh boʻlsa — saytdagi formaga.
- **Toʻlov turlari**: `paymentMethods` (FAQ javobida chiqadi).
- **Statistika va sharhlar**: `stats` (qoʻshimcha kartalar), `reviews`. `reviews` boʻsh boʻlsa boʻlim yashiriladi. Faqat haqiqiy maʼlumot yozing.
- **Tillar**: `languages`.
- **Hujjat turlari**: `documents` + `pricing.documents` + `i18n.js` dagi `documents.items` (uch tilda) + `main.js` dagi `ICONS` (belgi).
- **Matnlar va FAQ**: `assets/js/i18n.js`.

### Narxlar (`pricing`)

Hozir `enabled: false` — kalkulyator “narx soʻrov boʻyicha” deb koʻrsatadi. Undagi raqamlar **namuna**, haqiqiy narx emas. Haqiqiy narxlarni yozib, `enabled: true` qiling.

Formula: `(hujjat narxi × muddat koeffitsiyenti + notarial tasdiq) × soni`. Til narxga taʼsir qilmaydi.

### Arizalar (`LEAD_ENDPOINT`)

`null` boʻlsa, forma arizani hech qayerga yubormaydi: foydalanuvchiga tayyor matnni nusxalab Telegram yoki telefon orqali yuborish taklif qilinadi.

Server manzili yozilsa, quyidagi JSON `POST` qilinadi (2xx javob — muvaffaqiyat):

```json
{"name":"","phone":"+998901234567","document":"diploma","language":"en","comment":"","lang":"uz","source":"website"}
```

Server boshqa domenda boʻlsa, CORS ruxsati kerak. Tekshiruv va spamdan himoyani serverda ham bajaring.
Telegram bot tokenini hech qachon sayt kodiga yozmang.

## Brend

- Yorugʻ dizayn: oq fon, navbatlashuvchi boʻlimlar `#F3F7F7`, matn `#0F1F1E` / `#4D6361`.
- Asosiy rang: toʻq teal `#0B4F4F` (tugmalar, toʻq panellar, footer); sarlavhadagi urgʻu `#0E8A7E` (faqat yirik matn va belgilar); mint `#2EE6A8` — faqat toʻq fondagi kichik belgilar. Logo: `logo.svg`, footerda `logo-dark.svg`.
- Sarlavhada urgʻulanadigan soʻz `i18n.js` da `*yulduzcha*` bilan belgilanadi (`hero.title`).
- Shrift: Onest 400–700, `assets/fonts/` da (OFL; lotin va kirill). Barcha tokenlar `style.css` boshida.
- oʻ va gʻ uchun `ʻ` (U+02BB), tutuq belgisi uchun `ʼ`.

## Statik matn (`index.html`)

Birinchi chizishda siljish (CLS) boʻlmasligi uchun `index.html` ichida oʻzbekcha matn va roʻyxatlarning nusxasi bor; `main.js` uni `config.js` + `i18n.js` dan qayta chizadi. Kontakt, hujjat turi yoki oʻzbekcha matn oʻzgarsa, `index.html` dagi nusxani ham yangilang.

## Deploy

**GitHub Pages**: Settings → Pages → *Deploy from a branch*, `main` / `/ (root)`; keyin oʻz domeningizni kiriting va DNS yozuvlarini qoʻying. (Private repozitoriyada Pages pullik tarifni talab qiladi.)

**nginx**:

```bash
rsync -av --delete --exclude .git ./ user@server:/var/www/lingvex/
```

```nginx
server {
    listen 80;
    server_name example.com;
    root /var/www/lingvex;
    index index.html;
    location / { try_files $uri $uri/ =404; }
}
```

HTTPS uchun: `sudo certbot --nginx -d example.com`

## Toʻldirilishi kerak (TODO)

- [ ] Telefon(lar), Telegram akkaunt/bot, Instagram, email
- [ ] Manzil, moʻljal, ish vaqti, xarita havolasi
- [ ] Yuridik nom
- [ ] Haqiqiy narxlar (`pricing`) va `enabled: true`
- [ ] Toʻlov turlari
- [ ] Haqiqiy statistika va sharhlar (ixtiyoriy)
- [ ] `LEAD_ENDPOINT` (arizalarni qabul qiluvchi server)
- [ ] Domen: `robots.txt`, `sitemap.xml`, `og:url`, `og:image`, canonical
- [ ] Xizmatlar roʻyxati va FAQ javoblarini (maxfiylik, kuryer, apostil, ogʻzaki tarjima) egasi bilan tasdiqlash
