"use client";

import { useRef } from "react";
import Link from "next/link";

// Волна 12 (аудит доступности). До неё на ширине ≤760px правило
// `.nav__links { display: none }` убирало из шапки ВСЮ навигацию и телефон, а замены
// не было — с мобильного на внутренней странице пользователь мог уйти только по
// хлебным крошкам. Здесь нативный <details>/<summary>:
//  • работает без JS (клавиша Enter/Space и тап раскрывают элемент средствами браузера);
//  • сам отдаёт скринридеру роль и состояние (aria-expanded) — без ручного ARIA;
//  • JS используется ровно для одного улучшения: закрыть панель после клика по ссылке,
//    иначе якорь вида /#calculator на самой главной не перезагружает страницу и меню
//    остаётся раскрытым поверх контента.
// Состояние НЕ контролируется через useState — <details> остаётся неуправляемым,
// поэтому расхождения гидратации между сервером (open=false) и клиентом невозможны.

interface Props {
  phoneHref: string;
  phoneText: string;
}

export default function MobileMenu({ phoneHref, phoneText }: Props) {
  const ref = useRef<HTMLDetailsElement>(null);
  const close = () => {
    if (ref.current) ref.current.open = false;
  };

  return (
    <details className="navmenu" ref={ref}>
      <summary className="navmenu__toggle">
        <span className="navmenu__bars" aria-hidden="true" />
        <span>Меню</span>
      </summary>
      <nav className="navmenu__panel" aria-label="Мобильное меню">
        <Link href="/dlya-zakupok/" onClick={close}>Для закупок</Link>
        <a href="/#price" onClick={close}>Прайс-лист</a>
        <Link href="/obekty/" onClick={close}>Объекты</Link>
        <Link href="/park/" onClick={close}>Парк техники</Link>
        <Link href="/geo/" onClick={close}>География</Link>
        <Link href="/documents/" onClick={close}>Допуски и документы</Link>
        <Link href="/faq/" onClick={close}>Вопросы</Link>
        <a href={phoneHref} onClick={close}>{phoneText}</a>
      </nav>
    </details>
  );
}
