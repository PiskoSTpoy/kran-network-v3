export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],

  // Волна 14 (дедупликация). Три страницы раздела /documents/ удалены: договор
  // аренды, акт выполненных работ и комплект документов на технику и оператора —
  // общефедеральные темы, на site-08 они были типовым каркасом без собственного
  // содержания и давали до 0,60 совпадения по 6-граммам с соседними проектами.
  //
  // Волна 17 (топология). До неё эти три URL уходили постоянным редиректом на
  // чужой домен. Убрано: 301 с домена A на домен B — техническое заявление
  // «сайты под общим управлением», и для площадки, которая представляется
  // независимой компанией Югры, это заявление ложное. Передавать по редиректу
  // тоже было нечего: домен не опубликован, накопленного веса на старых URL нет.
  // Теперь все три ведут в собственный раздел /documents/, где та же тема дана
  // абзацем со ссылкой на норму, а место отдано разрешительной логистике Югры.
  routeRules: {
    '/documents/dogovor-arendy-krana/': { redirect: { to: '/documents/', statusCode: 301 } },
    '/documents/akt-vypolnennyh-rabot/': { redirect: { to: '/documents/', statusCode: 301 } },
    '/documents/dokumenty-na-tehniku-i-operatora/': { redirect: { to: '/documents/', statusCode: 301 } },

    // Волна 16 (структурное расхождение). Сайт перестроен вокруг двух осей —
    // ДАТЫ (раздел /zimniki/) и МАРШРУТА (раздел /napravleniya/). Прежние разделы
    // /geo/, /uslugi/, /keysy/ и /blog/ были сетевым архетипом: города как разделы,
    // две карточки услуг, четыре «иллюстративных сценария», блог из двух статей.
    // Их содержимое не выброшено, а свёрнуто в новые разделы, поэтому каждый старый
    // URL отдаёт 301 на страницу, где эта тема теперь живёт, а не 404.
    '/blog/': { redirect: { to: '/zimniki/', statusCode: 301 } },
    '/blog/zimniki-grafik-otkrytiya/': { redirect: { to: '/zimniki/', statusCode: 301 } },
    '/blog/raschet-gruzopodyomnosti-zimnika/': { redirect: { to: '/zimniki/raschet-gruzopodyomnosti/', statusCode: 301 } },

    '/geo/mestorozhdeniya-hmao/': { redirect: { to: '/napravleniya/', statusCode: 301 } },
    '/geo/surgut/': { redirect: { to: '/napravleniya/surgutskiy-rayon/', statusCode: 301 } },
    '/geo/nizhnevartovsk/': { redirect: { to: '/napravleniya/nizhnevartovskiy-rayon/', statusCode: 301 } },
    // Приобское месторождение и переправа через Обь разобраны в Ханты-Мансийском
    // направлении: месторождение расположено вблизи села Селиярово, а не в черте Нефтеюганска.
    '/geo/nefteyugansk/': { redirect: { to: '/napravleniya/hanty-mansiyskiy-rayon/', statusCode: 301 } },

    '/uslugi/kran-vezdehod-dlya-mestorozhdeniy/': { redirect: { to: '/zimniki/', statusCode: 301 } },
    '/uslugi/avtokran-surgut/': { redirect: { to: '/napravleniya/surgutskiy-rayon/', statusCode: 301 } },

    '/keysy/': { redirect: { to: '/napravleniya/', statusCode: 301 } },
    '/keysy/raschet-daty-vyezda-po-zimniku/': { redirect: { to: '/zimniki/', statusCode: 301 } },
    '/keysy/obsluzhivanie-truboprovodov-samotlora/': { redirect: { to: '/napravleniya/nizhnevartovskiy-rayon/', statusCode: 301 } },
    '/keysy/montazh-na-gres/': { redirect: { to: '/napravleniya/surgutskiy-rayon/', statusCode: 301 } },
    '/keysy/podacha-cherez-pereprava/': { redirect: { to: '/napravleniya/hanty-mansiyskiy-rayon/', statusCode: 301 } },
  },

  // Волна 15. На этой машине `nuxt generate` периодически падал с
  // EPERM: rename ... .tmp -> ... в node_modules/.cache/nuxt/.nuxt/cache/nitro/prerender:
  // атомарная запись кэша префрендера (writeFile + rename) конфликтует с
  // антивирусом/индексатором Windows, который успевает открыть свежий .tmp.
  // Падали разные страницы от прогона к прогону — то есть это гонка на ФС,
  // а не ошибка страницы. Префрендер по одному маршруту за раз убирает гонку;
  // цена — несколько лишних секунд сборки на 20 страницах.
  nitro: {
    prerender: { concurrency: 1 },
  },

  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: 'anonymous' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Playfair+Display:wght@600;700;900&display=swap' },
      ],
    },
  },
})
