<script setup lang="ts">
/* =============================================================================
   RigSpecCard — карточка машины парка для хаба /park/.

   Волна 23. Остальные хабы сайта уже заняли два визуальных языка: /zimniki/ —
   нумерованный список-оглавление (`.idx`), /napravleniya/ — таблица + сетка
   «число + одна строка» (`.dir`). Плодить третий хаб с той же сеткой значило
   бы попасть в собственное правило «варьировать структуру, а не только цвет».
   Здесь — мини-паспорт: боковой бейдж с силуэтом машины и грид из 4 паспортных
   цифр внутри карточки, а не одна цифра снаружи. Цифры даны as-is из
   data/season.ts (RIGS), чтобы карточка не разъезжалась со страницей модели.
   ============================================================================= */
import type { Rig } from '~/data/season'
import { ru } from '~/data/season'

defineProps<{
  rig: Rig
  to: string
}>()
/* Волна 24: третья машина парка (спецшасси МЗКТ) — клиренс шасси производитель
   не публикует. «не публикуется» — тот же честный принцип, что и у остальной
   фактуры сайта: пробел в источнике показан явно, а не скрыт нулём или прочерком. */
</script>

<template>
  <NuxtLink class="rsc card" :to="to" data-tilt>
    <div class="rsc__head">
      <span class="card-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 20V9l9 4M4 9h5" />
          <path d="M13 13l7 2.2M20 15.2V20M9 20l1.5-6M6 20h11" />
        </svg>
      </span>
      <div>
        <span class="rsc__cap">{{ rig.capacity }} т</span>
        <h3 class="rsc__name">{{ rig.name }}</h3>
      </div>
    </div>
    <p class="rsc__model">{{ rig.model }} · {{ rig.chassis }}</p>

    <dl class="rsc__grid">
      <div><dt>Масса</dt><dd>{{ ru(rig.mass) }} т</dd></div>
      <div><dt>Опорный контур</dt><dd>{{ rig.outriggerFootprint }}</dd></div>
      <div><dt>Стрела</dt><dd>{{ ru(rig.boom) }} м</dd></div>
      <div><dt>Просвет шасси</dt><dd>{{ rig.clearance ? rig.clearance + ' мм' : 'не публикуется' }}</dd></div>
    </dl>

    <span class="rsc__more">Паспорт машины →</span>
  </NuxtLink>
</template>

<style scoped>
.rsc { display: grid; gap: 14px; padding: 24px; text-decoration: none; align-content: start; }
.rsc__head { display: flex; align-items: center; gap: 14px; }
.rsc__cap { display: block; font-family: var(--display); font-weight: 700; font-size: 1.4rem; color: var(--accent-2); line-height: 1; }
.rsc__name { margin-top: 4px; font-size: 1.05rem; }
.rsc__model { font-size: .84rem; color: var(--muted); }
.rsc__grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 16px; margin: 4px 0 0; padding-top: 14px; border-top: 1px solid var(--line); }
.rsc__grid dt { font-size: .72rem; color: var(--muted); text-transform: uppercase; letter-spacing: .03em; }
.rsc__grid dd { margin: 2px 0 0; font-family: var(--display); font-weight: 700; font-size: .96rem; }
.rsc__more { margin-top: 4px; font-size: .84rem; font-weight: 700; color: var(--accent-2); }
</style>
