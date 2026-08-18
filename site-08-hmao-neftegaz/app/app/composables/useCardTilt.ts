import { onBeforeUnmount, onMounted } from 'vue'

/**
 * Волна 13-D. 3D-наклон карточек с бликом.
 *
 * Правила, из-за которых код выглядит именно так:
 *  - только `transform` (наклон карточки) и `opacity` (появление блика) — ни одна
 *    анимация не трогает layout/paint-свойства;
 *  - `(pointer: fine)` — на тач-устройствах наклона нет вообще (там нет курсора,
 *    а синтетический mousemove после тапа оставлял бы карточку в перекошенном виде);
 *  - `prefers-reduced-motion: reduce` СНИМАЕТ ПОДПИСКИ, а не просто обнуляет цифры:
 *    после переключения на карточках не остаётся ни одного слушателя;
 *  - обе медиа-выборки слушаются на `change`: гибридный ноутбук с тачскрином и
 *    системная настройка анимаций могут поменяться прямо во время сессии.
 *
 * Инициализация висит на `onMounted` вызывающей страницы. Это принципиально:
 * `nuxtApp.hook('app:suspense:resolve')` срабатывает ТОЛЬКО на первой загрузке
 * приложения и молчит при SPA-переходе (реальный баг волны 11 на этом сайте —
 * оглавление и полоса прогресса не заводились при переходе по внутренней ссылке).
 * `onMounted` страницы отрабатывает в обоих случаях.
 */

/** Курсор внутри элемента: -0.5…0.5. Зажим обязателен — getBoundingClientRect
 *  внутри обработчика возвращает УЖЕ наклонённую (чуть большую) рамку, и без
 *  ограничения угол выбегал за 6° примерно на 0,15°. */
export function relPos(client: number, start: number, size: number): number {
  const v = (client - start) / size - 0.5
  return v < -0.5 ? -0.5 : v > 0.5 ? 0.5 : v
}

/** Чистая функция — вынесена ради изолируемой проверки математики наклона. */
export function tiltTransform(px: number, py: number, maxDeg = 6): string {
  // px, py — положение курсора внутри карточки в диапазоне -0.5…0.5 (0 — центр)
  const rx = (-py * 2 * maxDeg).toFixed(2)
  const ry = (px * 2 * maxDeg).toFixed(2)
  return `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translate3d(0,-3px,0)`
}

/** Смещение блика (в процентах его собственного размера) вслед за курсором. */
export function glarePos(px: number, py: number): [string, string] {
  return [`${(px * 46).toFixed(1)}%`, `${(py * 46).toFixed(1)}%`]
}

export function useCardTilt(selector = '[data-tilt]', maxDeg = 6) {
  let els: HTMLElement[] = []
  let motionMq: MediaQueryList | null = null
  let pointerMq: MediaQueryList | null = null
  let bound = false
  let raf = 0

  const allowed = () => !!pointerMq?.matches && !motionMq?.matches

  function reset(el: HTMLElement) {
    el.classList.remove('is-tilting')
    el.style.removeProperty('transform')
    el.style.removeProperty('--glare-x')
    el.style.removeProperty('--glare-y')
  }

  function onEnter(e: PointerEvent) {
    if (e.pointerType !== 'mouse') return
    ;(e.currentTarget as HTMLElement).classList.add('is-tilting')
  }

  function onMove(e: PointerEvent) {
    if (e.pointerType !== 'mouse') return
    // currentTarget обнуляется сразу после диспетчеризации — забираем его СЕЙЧАС,
    // а не внутри колбэка requestAnimationFrame
    const el = e.currentTarget as HTMLElement
    const cx = e.clientX
    const cy = e.clientY
    if (raf) cancelAnimationFrame(raf)
    raf = requestAnimationFrame(() => {
      raf = 0
      const r = el.getBoundingClientRect()
      if (!r.width || !r.height) return
      const px = relPos(cx, r.left, r.width)
      const py = relPos(cy, r.top, r.height)
      const [gx, gy] = glarePos(px, py)
      el.style.transform = tiltTransform(px, py, maxDeg)
      el.style.setProperty('--glare-x', gx)
      el.style.setProperty('--glare-y', gy)
    })
  }

  function onLeave(e: PointerEvent) {
    reset(e.currentTarget as HTMLElement)
  }

  function bind() {
    if (bound) return
    els = Array.from(document.querySelectorAll<HTMLElement>(selector))
    for (const el of els) {
      el.addEventListener('pointerenter', onEnter)
      el.addEventListener('pointermove', onMove)
      el.addEventListener('pointerleave', onLeave)
      el.addEventListener('pointercancel', onLeave)
    }
    bound = true
  }

  function unbind() {
    for (const el of els) {
      el.removeEventListener('pointerenter', onEnter)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      el.removeEventListener('pointercancel', onLeave)
      reset(el)
    }
    els = []
    bound = false
    if (raf) {
      cancelAnimationFrame(raf)
      raf = 0
    }
  }

  function apply() {
    if (allowed()) bind()
    else unbind()
  }

  onMounted(() => {
    motionMq = window.matchMedia('(prefers-reduced-motion: reduce)')
    pointerMq = window.matchMedia('(pointer: fine)')
    motionMq.addEventListener('change', apply)
    pointerMq.addEventListener('change', apply)
    apply()
  })

  onBeforeUnmount(() => {
    motionMq?.removeEventListener('change', apply)
    pointerMq?.removeEventListener('change', apply)
    unbind()
  })

  // наружу — для отладки и для повторного сканирования, если разметка изменилась
  return {
    refresh: () => {
      unbind()
      apply()
    },
    get count() {
      return els.length
    },
  }
}
