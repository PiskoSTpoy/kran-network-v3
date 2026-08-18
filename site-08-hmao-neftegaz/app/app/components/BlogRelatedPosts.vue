<script setup lang="ts">
// Блок «Читать дальше» — карточки других статей блога.
// Никакой фабрикации: принимает готовый массив items с реальными путями.
// На этом сайте всего 2 статьи в блоге, поэтому в реальном использовании
// показываем 1 карточку — «другую» статью, а не выдуманные 3 позиции.
// Если items пустой (одиночная статья) — секция не рендерится вовсе.
defineProps<{
  items: { title: string; description: string; to: string; tag?: string }[]
}>()
</script>

<template>
  <section v-if="items.length" class="related-posts section wrap" aria-labelledby="related-posts-heading">
    <h2 id="related-posts-heading" class="related-posts__title">Читать дальше</h2>
    <div class="related-posts__grid" :class="{ 'related-posts__grid--single': items.length === 1 }">
      <NuxtLink
        v-for="p in items"
        :key="p.to"
        :to="p.to"
        class="card related-posts__card"
      >
        <span v-if="p.tag" class="related-posts__tag">{{ p.tag }}</span>
        <h3 class="related-posts__h">{{ p.title }}</h3>
        <p class="related-posts__desc">{{ p.description }}</p>
        <span class="related-posts__cta">Читать →</span>
      </NuxtLink>
    </div>
  </section>
</template>

<style>
.related-posts { padding-top: 8px; }
.related-posts__title {
  font-size: clamp(1.25rem, 2.4vw, 1.65rem);
  margin: 0 0 22px;
  font-family: var(--display);
  color: var(--ink);
}
.related-posts__grid {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
}
.related-posts__grid--single {
  grid-template-columns: minmax(0, 560px);
}
.related-posts__card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 26px;
  text-decoration: none;
  color: inherit;
}
.related-posts__tag {
  /* var(--accent) на белой карточке — 2,38:1 при .72rem (нужно 4,5:1) → --accent-2 */
  color: var(--accent-2);
  font-family: var(--display);
  font-size: .72rem;
  font-weight: 700;
  letter-spacing: .06em;
  text-transform: uppercase;
}
.related-posts__h {
  font-size: 1.08rem;
  font-family: var(--display);
  font-weight: 700;
  margin: 6px 0 0;
  line-height: 1.3;
}
.related-posts__desc {
  color: var(--muted);
  font-size: .9rem;
  line-height: 1.55;
  margin: 6px 0 14px;
  flex: 1;
}
.related-posts__cta {
  color: var(--accent-2);
  font-weight: 700;
  font-size: .86rem;
}
</style>
