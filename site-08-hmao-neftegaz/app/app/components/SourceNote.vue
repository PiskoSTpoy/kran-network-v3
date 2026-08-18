<script setup lang="ts">
/* Блок «Источники, проверено …».
   Стоит на КАЖДОЙ странице, где есть норматив, дата или цифра. Смысл не
   декоративный: фактура сезона протухает — даты объявляют заново каждый год,
   лимиты пересматривают по промерам. Читатель должен видеть, на какой день
   проверено то, что он читает, и куда пойти сверять самому.
   Дата берётся из data/season.ts, чтобы не разъезжаться по страницам. */
import { CHECKED } from '~/data/season'

defineProps<{
  items: { href: string; text: string }[]
  /** Дополнительная оговорка после списка, если она нужна странице. */
  note?: string
}>()
</script>

<template>
  <div class="src">
    <p class="src__head">Источники, проверено {{ CHECKED }}</p>
    <ul class="src__list">
      <li v-for="s in items" :key="s.href">
        <a :href="s.href" target="_blank" rel="noopener">{{ s.text }}</a>
      </li>
    </ul>
    <p v-if="note" class="src__note">{{ note }}</p>
  </div>
</template>

<style scoped>
.src {
  border-top: 1px solid var(--line);
  border-left: 3px solid var(--accent);
  background: var(--surface);
  border-radius: 4px;
  padding: 18px 20px;
  max-width: 82ch;
}
.src__head { font-size: .82rem; font-weight: 700; color: var(--ink); }
.src__list { margin: 10px 0 0; padding-left: 20px; font-size: .8rem; color: var(--muted); }
.src__list li + li { margin-top: 6px; }
/* --accent-2 на белом = 4,92:1; подчёркивание — чтобы ссылка отличалась не только цветом */
.src__list a { color: var(--accent-2); text-decoration: underline; text-underline-offset: 3px; }
.src__list a:hover { color: var(--ink); }
.src__note { margin-top: 12px; font-size: .8rem; color: var(--muted); }
</style>
