export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],
  // Волна 14 (дедупликация сети). /documents/dokumenty-na-operatora/ удалена:
  // страница отвечала на тот же запрос, что и собственная статья блога про
  // аттестацию оператора КМУ (внутренняя каннибализация), и одновременно повторяла
  // каркас «комплект документов на технику и оператора» — тема site-01 по реестру.
  // 301 ведёт на страницу-владельца темы внутри сайта, чтобы не терять входящие ссылки.
  // Волна 16 (структурное расхождение). Ось сайта сменилась с «услуги» на «груз»,
  // а география — с административных единиц на шоссе. Старые URL сохраняем 301-ми,
  // каждый — на ближайшего по смыслу преемника, а не скопом на главную:
  //   /uslugi/dostavka-razgruzka-manipulyatorom/ → /gruzy/            (весь раздел грузов и есть эта услуга)
  //   /uslugi/manipulyator-tyazhelyy-10-20-tonn/ → /gruzy/zhbi-i-plity/ (тяжёлый класс = ЖБИ)
  //   /uslugi/manipulyator-v-moskvu/            → /napravleniya/       (московский слой разобран в хабе направлений)
  //   /geo/balashiha/                           → /napravleniya/gorkovskoe/ (Балашиха стоит на Горьковском шоссе)
  //   /geo/himki/, /geo/odintsovo/              → /napravleniya/       (Ленинградское и Минское в четвёрку не входят —
  //                                                                     честнее хаб, чем натянутое соответствие)
  //   /park/<модель>/                           → /park/               (четыре карточки заменены одной таблицей)
  routeRules: {
    '/documents/dokumenty-na-operatora/**': { redirect: { to: '/blog/attestaciya-operatora-kmu/', statusCode: 301 } },
    '/documents/dokumenty-na-operatora': { redirect: { to: '/blog/attestaciya-operatora-kmu/', statusCode: 301 } },

    '/uslugi/dostavka-razgruzka-manipulyatorom/**': { redirect: { to: '/gruzy/', statusCode: 301 } },
    '/uslugi/dostavka-razgruzka-manipulyatorom': { redirect: { to: '/gruzy/', statusCode: 301 } },
    '/uslugi/manipulyator-tyazhelyy-10-20-tonn/**': { redirect: { to: '/gruzy/zhbi-i-plity/', statusCode: 301 } },
    '/uslugi/manipulyator-tyazhelyy-10-20-tonn': { redirect: { to: '/gruzy/zhbi-i-plity/', statusCode: 301 } },
    '/uslugi/manipulyator-v-moskvu/**': { redirect: { to: '/napravleniya/', statusCode: 301 } },
    '/uslugi/manipulyator-v-moskvu': { redirect: { to: '/napravleniya/', statusCode: 301 } },

    '/geo/balashiha/**': { redirect: { to: '/napravleniya/gorkovskoe/', statusCode: 301 } },
    '/geo/balashiha': { redirect: { to: '/napravleniya/gorkovskoe/', statusCode: 301 } },
    '/geo/himki/**': { redirect: { to: '/napravleniya/', statusCode: 301 } },
    '/geo/himki': { redirect: { to: '/napravleniya/', statusCode: 301 } },
    '/geo/odintsovo/**': { redirect: { to: '/napravleniya/', statusCode: 301 } },
    '/geo/odintsovo': { redirect: { to: '/napravleniya/', statusCode: 301 } },

    '/park/inman-im-150/**': { redirect: { to: '/park/', statusCode: 301 } },
    '/park/inman-im-150': { redirect: { to: '/park/', statusCode: 301 } },
    '/park/soosan-scs334/**': { redirect: { to: '/park/', statusCode: 301 } },
    '/park/soosan-scs334': { redirect: { to: '/park/', statusCode: 301 } },
    '/park/kanglim-ks1256/**': { redirect: { to: '/park/', statusCode: 301 } },
    '/park/kanglim-ks1256': { redirect: { to: '/park/', statusCode: 301 } },
    '/park/palfinger-pk23500/**': { redirect: { to: '/park/', statusCode: 301 } },
    '/park/palfinger-pk23500': { redirect: { to: '/park/', statusCode: 301 } },

    // Слаг кейса переименован: разбор перестал быть про конкретно Химки (Ленинградское
    // шоссе в четвёрку направлений не входит) и стал про регламент логопарка вообще.
    // Слаг, который врёт про содержание страницы, — такой же дефект, как битая ссылка.
    '/keysy/razgruzka-na-sklade-himki/**': { redirect: { to: '/keysy/razgruzka-na-logoparke/', statusCode: 301 } },
    '/keysy/razgruzka-na-sklade-himki': { redirect: { to: '/keysy/razgruzka-na-logoparke/', statusCode: 301 } },
  },
  // Волна 15. `nuxt generate` пререндерит каждый маршрут в двух формах: из роутера
  // (/park/inman-im-150) и найденную краулером в разметке (/park/inman-im-150/).
  // Обе формы дают ОДИН ключ кэша payload-а, и на Windows два параллельных
  // atomicWrite (write .tmp → rename поверх существующего файла) стабильно ловят
  // EPERM: rename поверх файла, открытого вторым запросом, запрещён. Сборка падала
  // с [500] Server Error на случайных страницах — каждый раз на разных.
  // Кэш пререндера переведён в память: в рамках одного процесса сборки он решает
  // ту же задачу (не считать payload повторно), файловых переименований не делает,
  // а статическая выдача от этого не меняется ни на байт.
  nitro: {
    storage: {
      'internal:nuxt:prerender': { driver: 'memory' },
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: 'anonymous' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap' },
        { rel: 'preconnect', href: 'https://api.fontshare.com' },
        { rel: 'stylesheet', href: 'https://api.fontshare.com/v2/css?f[]=satoshi@700,900,500&display=swap' },
      ],
    },
  },
})
