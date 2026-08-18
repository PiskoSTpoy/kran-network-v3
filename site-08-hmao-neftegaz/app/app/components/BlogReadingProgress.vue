<script setup lang="ts">
// Тонкая полоса прогресса чтения вверху страницы.
// Значение scaleX (0..1) считается по window.scrollY / (scrollHeight - innerHeight)
// внутри requestAnimationFrame-тика, чтобы не грузить скролл-хендлер.
// JS-инициализация подписывается на 'app:suspense:resolve' — иначе ранние
// подписки (mounted/window.load) могут случиться до окончания гидратации
// Suspense-обёртки страницы и породить Vue hydration mismatch
// (реально наблюдалось и зафиксировано в content-plan.md, волна 10, site-02).
//
// Прогрессивная деградация: без JS ScaleX остаётся 0 → полоса невидима;
// noscript-стиль дополнительно скрывает контейнер, чтобы гарантировать
// отсутствие видимой пустой полоски у пользователя без JS.
//
// prefers-reduced-motion: transition на transform отключается через CSS-media,
// сам scale тем не менее обновляется — пользователь по-прежнему видит текущий
// прогресс, но без плавного «догоняния» кадра.
import { ref, onBeforeUnmount, onMounted } from 'vue'

const scaleX = ref(0)
let ticking = false
let rafId: number | null = null

function computeProgress() {
  const doc = document.documentElement
  const total = doc.scrollHeight - window.innerHeight
  const y = window.scrollY || doc.scrollTop || 0
  scaleX.value = total > 0 ? Math.min(1, Math.max(0, y / total)) : 0
  ticking = false
}

function onScroll() {
  if (ticking) return
  ticking = true
  rafId = requestAnimationFrame(computeProgress)
}

function start() {
  computeProgress()
  // повторный addEventListener с той же функцией-ссылкой браузер игнорирует,
  // так что двойной подписки быть не может
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
}

const nuxtApp = useNuxtApp()
const off = nuxtApp.hook('app:suspense:resolve', start)

onMounted(() => {
  // как и в BlogTableOfContents: хук 'app:suspense:resolve' есть только на первой
  // загрузке. При переходе на статью по внутренней ссылке подписки на scroll
  // не появлялось вовсе — полоса прогресса просто стояла на нуле всю статью.
  if (!nuxtApp.isHydrating) start()
})

onBeforeUnmount(() => {
  off()
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  if (rafId != null) cancelAnimationFrame(rafId)
})

useHead({
  noscript: [
    { children: '<style>.reading-progress{display:none !important}</style>' },
  ],
})
</script>

<template>
  <div class="reading-progress" role="presentation" aria-hidden="true">
    <div class="reading-progress__bar" :style="{ transform: `scaleX(${scaleX})` }" />
  </div>
</template>

<style>
.reading-progress {
  position: fixed;
  top: 0; left: 0; right: 0;
  height: 3px;
  z-index: 30;
  pointer-events: none;
  background: transparent;
}
.reading-progress__bar {
  height: 100%;
  width: 100%;
  background: linear-gradient(90deg, var(--accent) 0%, var(--accent-2) 100%);
  transform: scaleX(0);
  transform-origin: 0 50%;
  transition: transform 120ms linear;
  will-change: transform;
}
@media (prefers-reduced-motion: reduce) {
  .reading-progress__bar { transition: none; }
}
</style>
