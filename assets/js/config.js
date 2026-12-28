/*
 * Lingvex — saytdagi barcha oʻzgaruvchan biznes maʼlumotlar.
 * Boʻsh qoldirilgan ("" yoki []) maʼlumot saytda koʻrsatilmaydi.
 */
window.LINGVEX_CONFIG = {
  // Arizalar yuboriladigan server manzili (POST JSON). null boʻlsa, foydalanuvchiga
  // tayyor matnni Telegram / telefon orqali yuborish taklif qilinadi.
  // DIQQAT: bu yerga hech qachon bot token yozmang — fayl hammaga ochiq.
  LEAD_ENDPOINT: "/leads/lingvex",

  legalName: "", // TODO: yuridik nom

  contacts: {
    phone: "+998 77 000 22 00",
    phone2: "",      // TODO
    telegram: "",    // TODO: toʻliq havola, "https://t.me/..." (akkaunt yoki kanal)
    telegramBot: "", // TODO: "https://t.me/..._bot" — boʻlsa, buyurtma tugmalari shunga olib boradi
    whatsapp: "",    // TODO: "https://wa.me/998..."
    instagram: "",   // TODO: "https://instagram.com/..."
    email: "",       // TODO
  },

  address: { uz: "Toshkent, Chilonzor tumani, Furqat koʻchasi, 11A", ru: "г. Ташкент, Чиланзарский р-н, ул.\u00a0Фуркат, 11А", en: "11A Furqat street, Chilanzar district, Tashkent" },
  landmark: { uz: "“Xalqlar doʻstligi” metrosi", ru: "метро «Халклар дустлиги»", en: "Xalqlar Doʻstligi metro station" },
  hours: { uz: "Du–Ju 09:00–17:00", ru: "Пн–Пт 09:00–17:00", en: "Mon–Fri 09:00–17:00" },
  mapUrl: "https://yandex.uz/maps/?pt=69.24510,41.30813&z=17&l=map",
  googleMapUrl: "https://www.google.com/maps/search/?api=1&query=41.30813,69.24510",

  // TODO: qabul qilinadigan toʻlov turlari, masalan ["Click", "Payme", "Naqd"].
  // Boʻsh boʻlsa, FAQda "menejer bilan kelishiladi" deb yoziladi.
  paymentMethods: [],

  // Qoʻshimcha statistika kartalari (tillar, hujjat turlari va xizmatlar soni avtomatik chiqadi).
  // TODO: faqat haqiqiy raqamlar. Masalan:
  // { value: "0000", label: { uz: "...", ru: "...", en: "..." } }
  stats: [],

  // TODO: faqat haqiqiy, ruxsat olingan sharhlar. Boʻsh boʻlsa boʻlim yashiriladi. Masalan:
  // { name: "...", text: { uz: "...", ru: "...", en: "..." } }
  reviews: [],

  // Hujjat turlari (nomlari i18n.js ichida, id boʻyicha).
  documents: ["passport", "diploma", "civil", "criminal", "bank", "poa", "medical", "license"],

  pricing: {
    // false boʻlsa kalkulyator "narx soʻrov boʻyicha" deb koʻrsatadi.
    enabled: false,
    // TODO: haqiqiy narxlar — quyidagilar faqat namuna (UZS, 1 dona hujjat tarjimasi).
    documents: {
      passport: 50000,
      diploma: 90000,
      civil: 60000,
      criminal: 60000,
      bank: 70000,
      poa: 90000,
      medical: 80000,
      license: 60000,
    },
    notary: 80000, // TODO: haqiqiy narx (1 hujjat uchun notarial tasdiq)
    // Muddat koeffitsiyenti (tarjima narxiga qoʻllanadi).
    urgency: { standard: 1, urgent: 1.5, sameday: 2 },
  },

  languages: [
    { code: "uz", name: { uz: "Oʻzbek", ru: "Узбекский", en: "Uzbek" } },
    { code: "ru", name: { uz: "Rus", ru: "Русский", en: "Russian" } },
    { code: "en", name: { uz: "Ingliz", ru: "Английский", en: "English" } },
    { code: "de", name: { uz: "Nemis", ru: "Немецкий", en: "German" } },
    { code: "fr", name: { uz: "Fransuz", ru: "Французский", en: "French" } },
    { code: "es", name: { uz: "Ispan", ru: "Испанский", en: "Spanish" } },
    { code: "it", name: { uz: "Italyan", ru: "Итальянский", en: "Italian" } },
    { code: "tr", name: { uz: "Turk", ru: "Турецкий", en: "Turkish" } },
    { code: "ar", name: { uz: "Arab", ru: "Арабский", en: "Arabic" } },
    { code: "zh", name: { uz: "Xitoy", ru: "Китайский", en: "Chinese" } },
    { code: "ko", name: { uz: "Koreys", ru: "Корейский", en: "Korean" } },
    { code: "ja", name: { uz: "Yapon", ru: "Японский", en: "Japanese" } },
    { code: "kk", name: { uz: "Qozoq", ru: "Казахский", en: "Kazakh" } },
    { code: "ky", name: { uz: "Qirgʻiz", ru: "Киргизский", en: "Kyrgyz" } },
    { code: "tg", name: { uz: "Tojik", ru: "Таджикский", en: "Tajik" } },
    { code: "pl", name: { uz: "Polyak", ru: "Польский", en: "Polish" } },
    { code: "cs", name: { uz: "Chex", ru: "Чешский", en: "Czech" } },
  ],
};
