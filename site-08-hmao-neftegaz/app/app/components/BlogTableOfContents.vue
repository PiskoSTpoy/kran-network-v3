<script setup lang="ts">
// Оглавление статьи (Table of contents) для длинных материалов блога.
// Показывается ТОЛЬКО если в контейнере contentSelector найдено >= 3 h2 —
// на короткой статье не рендерится вовсе (не создаёт визуального мусора).
//
// Механика:
// 1) На событие 'app:suspense:resolve' (после гидратации Suspense, а не в mounted —
//    см. content-plan.md волна 10 про реальный hydration mismatch на site-02)
//    сканирует h2 внутри контейнера, транслитерирует текст в slug и проставляет id.
//    Пользовательские id (если разработчик руками поставил на h2) — сохраняются.
// 2) Заполняет reactive items → рендерится список из <ClientOnly>.
//    <ClientOnly> нужен, потому что содержимое ToC зависит от результатов
//    клиентского скана DOM — на сервере ToC не отрисовывается, чтобы не
//    получить content mismatch между SSR- и client-версиями.
// 3) IntersectionObserver подсвечивает пункт, соответствующий верхнему видимому h2.
//    rootMargin '-88px 0px -60% 0px' даёт «активной» зоне полосу ниже sticky-хедера,
//    но выше нижней трети экрана, чтобы подсветка ощущалась естественно при прокрутке.
//
// Прогрессивная деградация: без JS ToC не рендерится, но h2 остаются простыми
// заголовками — читатель ничего не теряет; якорная навигация работает через
// проставленные id.
import { ref, onBeforeUnmount, onMounted } from 'vue'

const props = defineProps<{ contentSelector: string }>()

interface TocItem { id: string; text: string }
const items = ref<TocItem[]>([])
const activeId = ref<string>('')

let observer: IntersectionObserver | null = null
const nuxtApp = useNuxtApp()

function slugify(str: string): string {
  const map: Record<string, string> = {
    а:'a', б:'b', в:'v', г:'g', д:'d', е:'e', ё:'yo', ж:'zh', з:'z', и:'i', й:'y',
    к:'k', л:'l', м:'m', н:'n', о:'o', п:'p', р:'r', с:'s', т:'t', у:'u', ф:'f',
    х:'h', ц:'ts', ч:'ch', ш:'sh', щ:'sch', ъ:'', ы:'y', ь:'', э:'e', ю:'yu', я:'ya',
  }
  const lower = str.toLowerCase().trim()
  let out = ''
  for (const ch of lower) {
    if (map[ch] !== undefined) out += map[ch]
    else if (/[a-z0-9]/.test(ch)) out += ch
    else if (/\s|-/.test(ch)) out += '-'
  }
  return out.replace(/-+/g, '-').replace(/^-|-$/g, '') || 'section'
}

function setup() {
  const root = document.querySelector(props.contentSelector)
  if (!root) return
  const headings = Array.from(root.querySelectorAll<HTMLHeadingElement>('h2'))
  if (headings.length < 3) {
    items.value = []
    return
  }

  const seen = new Set<string>()
  const list: TocItem[] = []
  headings.forEach((h) => {
    const text = (h.textContent || '').trim()
    let id = h.id
    if (!id) {
      const base = slugify(text)
      id = base
      let i = 2
      while (seen.has(id)) id = `${base}-${i++}`
      h.id = id
    }
    seen.add(id)
    // отступ, чтобы якорь не уезжал под sticky-хедер (высота ~76px)
    h.style.scrollMarginTop = '92px'
    list.push({ id, text })
  })
  items.value = list

  if (observer) observer.disconnect()
  if (typeof IntersectionObserver === 'undefined') return
  observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((e) => e.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
    if (visible[0]) {
      activeId.value = (visible[0].target as HTMLElement).id
    }
  }, { rootMargin: '-88px 0px -60% 0px', threshold: 0 })
  headings.forEach((h) => observer!.observe(h))
}

const off = nuxtApp.hook('app:suspense:resolve', () => {
  // микро-таймаут выравнивает нас на следующий тик после того, как Vue
  // окончательно применил hydrated-DOM — тот же приём, что и в
  // site-02/plugins/scroll-reveal.client.ts.
  setTimeout(setup, 0)
})

onMounted(() => {
  // 'app:suspense:resolve' срабатывает только на ПЕРВОЙ загрузке приложения.
  // При клиентском переходе по внутренней ссылке (из /blog/ или из блока
  // «Читать дальше») хук уже не вызывается — и оглавление не появлялось вовсе,
  // а h2 оставались без id, ломая якорную навигацию. Проверено вживую:
  // full reload — 7 пунктов, SPA-переход — 0.
  // nuxtApp.isHydrating гарантирует, что на первой загрузке мы НЕ дублируем
  // вызов и не трогаем DOM до конца гидратации (ради чего хук и вводился).
  if (!nuxtApp.isHydrating) setTimeout(setup, 0)
})

onBeforeUnmount(() => {
  off()
  if (observer) observer.disconnect()
})
</script>

<template>
  <div class="toc-slot">
    <ClientOnly>
      <template v-if="items.length">
        <!-- <nav>, а не <aside>: это набор навигационных ссылок внутри страницы —
             скринридер даёт по нему прыжок как по ориентиру «навигация» -->
        <nav class="toc toc--desktop" aria-label="Содержание статьи">
          <p class="toc__title">В этой статье</p>
          <ol class="toc__list">
            <li
              v-for="it in items"
              :key="it.id"
              :class="{ 'is-active': activeId === it.id }"
            >
              <a :href="`#${it.id}`">{{ it.text }}</a>
            </li>
          </ol>
        </nav>
        <details class="toc toc--mobile">
          <summary>
            <span>Содержание статьи</span>
            <span class="toc--mobile__count"><span class="sr-only">разделов: </span>{{ items.length }}</span>
          </summary>
          <nav aria-label="Содержание статьи">
            <ol class="toc__list toc__list--mobile">
              <li v-for="it in items" :key="it.id">
                <a :href="`#${it.id}`">{{ it.text }}</a>
              </li>
            </ol>
          </nav>
        </details>
      </template>
    </ClientOnly>
  </div>
</template>

<style>
.toc-slot { font-family: var(--sans); }
.toc__title {
  margin: 0 0 12px;
  font-family: var(--display);
  font-weight: 700;
  font-size: .78rem;
  letter-spacing: .06em;
  text-transform: uppercase;
  color: var(--accent-2);
}
.toc__list {
  list-style: none;
  margin: 0;
  padding: 0;
  font-size: .86rem;
  counter-reset: toc;
}
.toc__list li {
  counter-increment: toc;
  padding: 5px 0 5px 14px;
  border-left: 2px solid transparent;
  transition: border-color .18s ease, background .18s ease;
  line-height: 1.35;
}
.toc__list li::before {
  content: counter(toc, decimal-leading-zero);
  /* номер пункта .72rem жирным: var(--accent) давал 2,38:1 на белом → --accent-2 (5,50:1) */
  color: var(--accent-2);
  font-family: var(--display);
  font-weight: 700;
  font-size: .72rem;
  margin-right: 8px;
  letter-spacing: .04em;
}
.toc__list li a {
  color: var(--muted);
  text-decoration: none;
  transition: color .18s ease;
}
.toc__list li a:hover { color: var(--accent-2); }
.toc__list li.is-active {
  border-left-color: var(--accent);
  background: linear-gradient(90deg, rgba(232,150,30,.09), transparent 70%);
}
.toc__list li.is-active a {
  color: var(--ink);
  font-weight: 600;
}
@media (prefers-reduced-motion: reduce) {
  .toc__list li { transition: none; }
  .toc__list li a { transition: none; }
}

.toc--desktop {
  position: sticky;
  top: 92px;
  padding: 22px 20px;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 4px;
  box-shadow: var(--shadow);
  max-height: calc(100vh - 108px);
  overflow-y: auto;
}
.toc--mobile { display: none; }

@media (max-width: 900px) {
  .toc--desktop { display: none; }
  .toc--mobile {
    display: block;
    margin: 0 0 22px;
    padding: 12px 18px;
    background: var(--surface);
    border: 1px solid var(--line);
    border-radius: 4px;
    box-shadow: var(--shadow);
    font-size: .92rem;
  }
  .toc--mobile summary {
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    list-style: none;
    font-family: var(--display);
    font-weight: 700;
    font-size: .82rem;
    letter-spacing: .04em;
    text-transform: uppercase;
    color: var(--accent-2);
    padding: 6px 0;
    /* тап-таргет не меньше 44px по высоте */
    min-height: 44px;
  }
  .toc--mobile summary::-webkit-details-marker { display: none; }
  .toc--mobile summary::after {
    content: "";
    display: inline-block;
    width: 10px; height: 10px;
    border-right: 1.5px solid var(--accent-2);
    border-bottom: 1.5px solid var(--accent-2);
    transform: rotate(45deg);
    transition: transform .2s ease;
    margin-right: 6px;
  }
  .toc--mobile[open] summary::after {
    transform: rotate(-135deg);
    margin-top: 6px;
  }
  .toc--mobile__count {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 22px; height: 22px;
    padding: 0 8px;
    border-radius: 11px;
    background: var(--accent);
    color: var(--ink);
    font-family: var(--sans);
    font-size: .74rem;
    font-weight: 700;
    letter-spacing: 0;
    text-transform: none;
    margin-left: auto;
  }
  .toc__list--mobile { padding-top: 8px; }
}
</style>
