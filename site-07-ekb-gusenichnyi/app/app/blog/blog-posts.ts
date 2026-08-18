// Единый источник метаданных всех статей блога — используется хабом /blog,
// компонентом RelatedPosts и любым другим кодом, которому нужен список.
// Порядок в массиве управляет порядком карточек на хабе и приоритетом соседей.

export type BlogPost = {
  slug: string;
  href: string;
  title: string;
  excerpt: string;
  eyebrow: string;
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "specrazreshenie-tyazhelovesnyy-transport",
    href: "/blog/specrazreshenie-tyazhelovesnyy-transport/",
    title: "Спецразрешение на перевозку тяжеловесного транспорта — разбор для заказчика крана",
    excerpt: "Постановление №2060, пороги массы и габаритов и почему приказ №418 с его «4 рабочими днями» больше не действует на маршруте до Нижнего Тагила.",
    eyebrow: "Логистика перевозки",
  },
  {
    slug: "gusenichnyy-kran-ili-avtokran-otlichiya",
    href: "/blog/gusenichnyy-kran-ili-avtokran-otlichiya/",
    title: "Гусеничный кран или автокран: в чём принципиальная разница для промплощадки",
    excerpt: "Удельное давление 0,5 против 4–5 кг/см², работа без аутригеров и цена мобильности — что определяет выбор типа крана для промплощадки.",
    eyebrow: "Выбор техники",
  },
  {
    slug: "vetrovye-ogranicheniya-raboty-krana",
    href: "/blog/vetrovye-ogranicheniya-raboty-krana/",
    title: "Ветровые ограничения при работе гусеничного крана: что говорит регламент",
    excerpt: "Откуда берутся цифры 15 и 10 м/с, при чём тут паспорт крана и почему это важно для открытых промплощадок Урала.",
    eyebrow: "Регламент работ",
  },
  {
    slug: "mosty-na-marshrute-perevozki-krana",
    href: "/blog/mosty-na-marshrute-perevozki-krana/",
    title: "Мосты и путепроводы на маршруте: почему их состояние — не абстрактный риск",
    excerpt: "Уралуправтодор ремонтирует 14 сооружений на Р-242, Серовский тракт уже перекрывали из-за аварийного моста — как это связано со сроком спецразрешения.",
    eyebrow: "Логистика перевозки",
  },
  {
    slug: "rabota-krana-na-deystvuyushchem-kombinate",
    href: "/blog/rabota-krana-na-deystvuyushchem-kombinate/",
    title: "Регламент безопасности расплава на комбинате: при чём тут график стороннего крана",
    excerpt: "Приказ Ростехнадзора №512 регулирует работу с расплавом на заводе. Наш кран его не касается напрямую — но это часть того, почему допуск на территорию занимает время.",
    eyebrow: "Допуск на объект",
  },
];
