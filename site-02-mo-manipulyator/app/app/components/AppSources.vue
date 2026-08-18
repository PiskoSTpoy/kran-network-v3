<script setup lang="ts">
// Блок «Источники, проверено …».
//
// Зачем отдельным компонентом: фактура на сайте протухает молча. Норма меняется,
// текст остаётся, и сайт годами повторяет отменённый приказ (ровно это нашлось
// в Волне 14 — ФНП №533, утратившие силу 01.01.2021). Дата проверки рядом
// со ссылкой делает протухание видимым — и читателю, и тому, кто правит сайт.
defineProps<{
  items: Array<{ label: string; href: string }>
  date?: string
}>()
</script>

<template>
  <aside class="srcbox" aria-labelledby="srcbox-title">
    <h2 id="srcbox-title" class="srcbox__title">Источники, проверено {{ date || '12.08.2026' }}</h2>
    <ul class="srcbox__list">
      <!-- Внешний первоисточник открываем в новой вкладке (чтобы не терять страницу),
           внутреннюю ссылку — в текущей: новая вкладка на свой же сайт только мешает. -->
      <li v-for="s in items" :key="s.href">
        <a
          :href="s.href"
          :target="s.href.startsWith('http') ? '_blank' : undefined"
          :rel="s.href.startsWith('http') ? 'noopener' : undefined"
        >{{ s.label }}</a>
      </li>
    </ul>
    <p class="srcbox__note">
      Дата рядом со ссылкой — не украшение: если она старше года, считайте цифры на этой странице
      требующими перепроверки и спрашивайте актуальные при заявке.
    </p>
  </aside>
</template>

<style scoped>
.srcbox {
  margin-top: clamp(28px, 4vw, 44px);
  border: 1px dashed var(--field-line);
  border-radius: 16px;
  padding: 20px 22px;
  background: var(--card);
}
.srcbox__title {
  font-family: var(--sans);
  font-size: .82rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: .05em;
  color: var(--accent-ink);
}
.srcbox__list { margin: 12px 0 0; padding-left: 20px; font-size: .84rem; color: var(--muted); }
.srcbox__list li + li { margin-top: 6px; }
.srcbox__list a { color: var(--accent-ink); }
.srcbox__note { margin-top: 12px; font-size: .78rem; color: var(--muted); max-width: 72ch; }
</style>
