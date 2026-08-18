import type { NextConfig } from "next";

/*
  Волна 14 (дедупликация сети). Восемь страниц site-03 дублировали общефедеральные темы
  и были удалены. Их URL продолжают жить 301-редиректами, чтобы не отдавать 404.

  Волна 16 (структурное расхождение). Раздел /uslugi/ расформирован, /keysy/ и /blog/
  свёрнуты в /obekty/, районные подстраницы услуг перенесены в /geo/. Все прежние URL
  живут 301-редиректами на страницу-преемника — тему, а не на главную: содержание
  каждой из них физически переехало в конкретный раздел.

  Волна 17 (топология). Раньше восемь редиректов из Волны 14 вели на ЧУЖОЙ домен.
  Это была ошибка уровня архитектуры: постоянный редирект с домена A на домен B —
  прямое заявление «эти два сайта под одним управлением», и делать такое заявление
  восемью доменами в адрес одного означает описать всю группу как один проект.
  Переносить туда было и нечего: домены не опубликованы, накопленного веса на старых
  URL не существует. Поэтому все внешние адресаты заменены на СВОИ страницы —
  ту, где тема реально освещена под петербургским углом. Ни одного кросс-доменного
  редиректа в конфиге больше нет, и появляться они не должны.
*/

const nextConfig: NextConfig = {
  /*
    Волна 16, техническая правка. Все внутренние ссылки, sitemap.xml и адреса
    в микроразметке BreadcrumbList на этом сайте написаны со слешем на конце,
    а Next по умолчанию отдавал на такой адрес 308 и уводил на вариант без слеша.
    То есть каждый внутренний переход шёл через редирект, а каждый URL из карты
    сайта не совпадал с фактическим. Включаем канонический вариант со слешем —
    он совпадает с тем, что уже опубликовано.
  */
  trailingSlash: true,
  async redirects() {
    return [
      // ── Волна 14 + Волна 17. Удалённые документные страницы уходят на СВОИ преемники.
      // Договор и приложения к нему живут в комплекте для закупок, остальное — в разделе
      // допусков, где тот же материал изложен коротко и с петербургской спецификой.
      { source: "/documents/dogovor-arendy", destination: "/dlya-zakupok/", statusCode: 301 },
      { source: "/documents/akt-vypolnennyh-rabot", destination: "/dlya-zakupok/priemka-i-oplata/", statusCode: 301 },
      { source: "/documents/dokumenty-na-tehniku-i-operatora", destination: "/documents/", statusCode: 301 },
      // Нормативные темы: преемник — та страница, где вопрос реально решается у нас
      { source: "/blog/attestaciya-kranovshchika", destination: "/dlya-zakupok/", statusCode: 301 },
      { source: "/blog/ekspertiza-promyshlennoy-bezopasnosti", destination: "/documents/", statusCode: 301 },
      { source: "/blog/rabota-krana-ryadom-s-lep", destination: "/obekty/promzona/", statusCode: 301 },
      // Найдено сверх реестра при вычитке: те же темы под другими слагами
      { source: "/blog/ogranichitel-gruzopodemnosti", destination: "/park/", statusCode: 301 },
      { source: "/blog/otvetstvennost-pri-incidente", destination: "/dlya-zakupok/", statusCode: 301 },

      // ── Волна 16. Блог свёрнут в /obekty/: фактура переехала в условия подачи
      // и в спецификацию объекта под охраной, темы остаются за site-03 по реестру.
      { source: "/blog/razvodnye-mosty-logistika", destination: "/obekty/", statusCode: 301 },
      { source: "/blog/rabota-ryadom-s-pamyatnikom-kgiop", destination: "/obekty/obekt-pod-ohranoy-kgiop/", statusCode: 301 },
      { source: "/blog", destination: "/obekty/", statusCode: 301 },

      // ── Волна 16. Примеры задач свёрнуты в спецификации по типам объектов
      { source: "/keysy/podacha-na-terminal-porta", destination: "/obekty/port-i-terminal/", statusCode: 301 },
      { source: "/keysy/montazh-na-namyvnoy-territorii", destination: "/obekty/namyvnaya-territoriya/", statusCode: 301 },
      { source: "/keysy/montazh-tyazhelogo-oborudovaniya-100t", destination: "/obekty/promzona/", statusCode: 301 },
      { source: "/keysy/nochnoy-vyezd-cherez-most", destination: "/obekty/", statusCode: 301 },
      { source: "/keysy", destination: "/obekty/", statusCode: 301 },

      // ── Волна 16. Раздел услуг заменён разделом объектов,
      // районные подстраницы услуг переехали в /geo/
      { source: "/uslugi/kran-dlya-porta-i-promzony/petrodvortsovyy", destination: "/geo/petrodvortsovyy/", statusCode: 301 },
      { source: "/uslugi/kran-dlya-porta-i-promzony/moskovskiy", destination: "/geo/moskovskiy/", statusCode: 301 },
      { source: "/uslugi/arenda-avtokrana-25-60-tonn/pushkinskiy", destination: "/geo/pushkinskiy/", statusCode: 301 },
      { source: "/uslugi/kran-dlya-porta-i-promzony", destination: "/obekty/port-i-terminal/", statusCode: 301 },
      { source: "/uslugi/arenda-avtokrana-25-60-tonn", destination: "/obekty/", statusCode: 301 },
      { source: "/uslugi", destination: "/obekty/", statusCode: 301 },
    ];
  },
};

export default nextConfig;
