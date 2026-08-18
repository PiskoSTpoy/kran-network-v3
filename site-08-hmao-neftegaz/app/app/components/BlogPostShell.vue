<script setup lang="ts">
// Общая обёртка одиночной статьи блога.
// Собирает три UX-элемента волны 11 без копипасты в каждой странице:
//  - <BlogReadingProgress> — фиксированная полоса прогресса вверху
//  - <BlogTableOfContents> — оглавление в правой колонке (desktop) / details (mobile)
//  - <BlogRelatedPosts> — блок «Читать дальше»
//
// Разметка статьи целиком приходит из default-слота — генератор ToC сканирует
// её DOM по contentSelector="#blog-article". Крошки — именованный слот
// (у каждой статьи собственные), CTA — переопределяемый слот с честным дефолтом
// (тот же CTA, что уже был на обеих статьях руками).
defineProps<{
  related?: { title: string; description: string; to: string; tag?: string }[]
}>()
</script>

<template>
  <main>
    <BlogReadingProgress />

    <nav class="crumbs wrap" aria-label="Хлебные крошки">
      <slot name="crumbs" />
    </nav>

    <div class="wrap blog-shell">
      <article id="blog-article" class="blog-shell__article prose">
        <slot />
      </article>
      <BlogTableOfContents content-selector="#blog-article" />
    </div>

    <BlogRelatedPosts :items="related || []" />

    <section class="section wrap">
      <slot name="cta">
        <a class="btn" href="/#order">Обсудить маршрут к месторождению →</a>
      </slot>
    </section>
  </main>
</template>

<style>
.blog-shell {
  display: grid;
  grid-template-columns: minmax(0, 820px) minmax(240px, 300px);
  gap: clamp(24px, 3vw, 44px);
  align-items: start;
  padding-block: 8px clamp(20px, 3vw, 40px);
}
.blog-shell__article {
  padding-block: clamp(20px, 3vw, 32px);
}
.blog-shell__article > .eyebrow {
  display: inline-block;
}
@media (max-width: 900px) {
  .blog-shell {
    grid-template-columns: 1fr;
    gap: 0;
  }
}
</style>
