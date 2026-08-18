<script setup lang="ts">
/* =============================================================================
   ParkModelArt — line-art чертёж машины парка с размерными выносками.

   Волна 28. У CraneWinterRoad (Волна ?, главная, #massa) картинка декоративная
   и aria-hidden — она не иллюстрирует конкретную цифру, только держит эстетику
   «лёд и пламя». Здесь другая задача: страницы моделей (/park/kran-vezdehod-*)
   ни разу не показывали машину, только текст и <dl>. Этот компонент — тот же
   визуальный язык (холодный ледяной контур снизу, тёплый янтарный акцент
   техники), но с честными размерными выносками, читающими цифры из ЕДИНСТВЕННОГО
   источника фактуры сайта (data/season.ts, RIGS) — компонент не хранит копий
   цифр, только пиксельную геометрию.

   ЧЕСТНОСТЬ ЧИСЕЛ. Все подписи — computed от rig.*, ничего не хардкожено:
   - chassisShort/axles — распознаны из rig.chassis («КАМАЗ-43118, колёсная
     формула 6×6» → бейдж «КАМАЗ-43118 · 6×6» и число полуосей = 6/2 = 3);
   - jibShort — распознан из rig.jib (у 25-тонной машины поле начинается с
     цифры — «7,5 м, угол наклона 0-30°», у 50-тонной — со слова
     «телескопический» и заканчивается на «17,0 м» максимального колена);
   - опорный контур, стрела, высота без гуська — ru(rig.*) как есть.
   Компонент рассчитан на 3 и 4 полуоси (axles === 3 / иначе). Для стотонной
   машины (МЗКТ-750001, 10×10, 5 полуосей) он не используется — см. страницу
   /park/kran-vezdehod-100-tonn/, где иллюстрации нет по решению задания.
   ============================================================================= */
import { computed } from 'vue'
import type { Rig } from '~/data/season'
import { ru } from '~/data/season'

const props = defineProps<{ rig: Rig }>()

const chassisShort = computed(() => {
  const name = props.rig.chassis.split(',')[0]?.trim() ?? props.rig.chassis
  const formula = props.rig.chassis.match(/\d+×\d+/)?.[0]
  return formula ? `${name} · ${formula}` : name
})

const axles = computed(() => {
  const n = Number(props.rig.chassis.match(/(\d+)×\d+/)?.[1] ?? 6)
  return Math.max(2, Math.round(n / 2))
})

const jibShort = computed(() => {
  const j = props.rig.jib ?? ''
  const lead = j.match(/^\d+,?\d*\s*м/)
  if (lead) return lead[0]
  const trail = j.match(/([\d,]+)\s*м$/)
  if (trail) return `до ${trail[1]} м`
  return j
})

const boomLabel = computed(() => `Стрела до ${ru(props.rig.boom)} м`)
const heightLabel = computed(() => `${ru(props.rig.maxHeightNoJib)} м без гуська`)
const footprintLabel = computed(() => `Опорный контур ${props.rig.outriggerFootprint}`)
const jibLabel = computed(() => `Гусёк ${jibShort.value}`)

const ariaLabel = computed(() =>
  `Схема ${props.rig.model}: опорный контур ${props.rig.outriggerFootprint}, стрела до `
  + `${ru(props.rig.boom)} м, высота подъёма без гуська ${ru(props.rig.maxHeightNoJib)} м, `
  + `гусёк ${jibShort.value}, шасси ${chassisShort.value}.`,
)
</script>

<template>
  <div class="pma-wrap">
    <svg
      class="pma"
      viewBox="0 0 700 440"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      :aria-label="ariaLabel"
      focusable="false"
    >
      <!-- ============================================== фон: лёд и пламя === -->
      <circle cx="644" cy="50" r="24" fill="var(--accent)" opacity=".14" />
      <circle cx="644" cy="50" r="24" fill="none" stroke="var(--accent)" stroke-width="1.2" opacity=".5" />
      <ellipse cx="390" cy="200" rx="185" ry="125" fill="var(--accent)" opacity=".07" />
      <g fill="var(--ink)" opacity=".16">
        <path d="M28 324 22 306 34 306Z M28 312 20 290 36 290Z" />
        <path d="M62 324 56 310 68 310Z M62 314 55 296 69 296Z" />
      </g>
      <rect x="0" y="324" width="700" height="62" fill="#D7E6EC" />
      <line x1="0" y1="324" x2="700" y2="324" stroke="#fff" stroke-width="1.5" opacity=".7" />
      <g stroke="var(--accent-2)" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".45">
        <path d="M48 332 68 339 58 347" />
        <path d="M604 337 629 333 644 342" />
      </g>
      <polygon points="96,324 604,324 574,362 126,362" fill="#EFF6F9" opacity=".9" />
      <line x1="150" y1="343" x2="550" y2="343" stroke="#B9C7CE" stroke-width="3" stroke-dasharray="14 10" stroke-linecap="round" />
      <ellipse cx="395" cy="328" rx="190" ry="9" fill="var(--ink)" opacity=".08" />

      <!-- ============================================== 3 полуоси (25 т) === -->
      <g v-if="axles === 3">
        <!-- машина -->
        <rect x="276" y="232" width="27" height="36" rx="3" fill="var(--ink)" opacity=".85" />
        <rect x="290" y="252" width="210" height="40" rx="5" fill="#fff" stroke="var(--ink)" stroke-width="2.2" />
        <g stroke="var(--ink)" stroke-width="2.2">
          <circle cx="333" cy="324" r="19" fill="#fff" /><circle cx="333" cy="324" r="6" fill="var(--ink)" opacity=".7" stroke="none" />
          <circle cx="381" cy="324" r="19" fill="#fff" /><circle cx="381" cy="324" r="6" fill="var(--ink)" opacity=".7" stroke="none" />
          <circle cx="469" cy="324" r="19" fill="#fff" /><circle cx="469" cy="324" r="6" fill="var(--ink)" opacity=".7" stroke="none" />
        </g>
        <path d="M330 292 220 322" stroke="var(--ink)" stroke-width="3" stroke-linecap="round" />
        <path d="M460 292 560 322" stroke="var(--ink)" stroke-width="3" stroke-linecap="round" />
        <rect x="212" y="320" width="18" height="6" rx="2" fill="var(--ink)" />
        <rect x="552" y="320" width="18" height="6" rx="2" fill="var(--ink)" />
        <rect x="457" y="216" width="48" height="62" rx="6" fill="#fff" stroke="var(--ink)" stroke-width="2.2" />
        <rect x="465" y="228" width="24" height="20" rx="2" fill="var(--accent-2)" opacity=".35" stroke="var(--ink)" stroke-width="1.4" />
        <line x1="440" y1="252" x2="255" y2="126" stroke="var(--accent)" stroke-width="7" stroke-linecap="round" />
        <line x1="442.3" y1="248.7" x2="257.3" y2="122.7" stroke="#fff" stroke-width="1.4" opacity=".55" stroke-linecap="round" />
        <line x1="255" y1="126" x2="255" y2="206" stroke="var(--ink)" stroke-width="1.6" stroke-dasharray="3 4" />
        <path d="M249 206q6 14 12 0" fill="none" stroke="var(--ink)" stroke-width="2.2" stroke-linecap="round" />
        <!-- съёмный решётчатый гусёк: сложен вдоль стрелы -->
        <line x1="255" y1="126" x2="205" y2="92" stroke="var(--ink)" stroke-width="2" stroke-linecap="round" />
        <line x1="253" y1="118" x2="203" y2="84" stroke="var(--ink)" stroke-width="1" opacity=".5" />

        <!-- выноска: гусёк -->
        <rect x="68" y="70" width="140" height="28" rx="14" fill="#fff" stroke="var(--accent)" stroke-width="1.4" />
        <text x="138" y="89" text-anchor="middle" font-family="var(--sans)" font-weight="700" font-size="12" fill="var(--ink)">{{ jibLabel }}</text>

        <!-- выноска: стрела -->
        <circle cx="255" cy="126" r="3" fill="var(--accent)" />
        <line x1="255" y1="126" x2="255" y2="100" stroke="var(--ink)" stroke-width="1" stroke-dasharray="2 3" />
        <rect x="254" y="82" width="124" height="20" rx="4" fill="#fff" opacity=".85" />
        <text x="260" y="96" text-anchor="start" font-family="var(--sans)" font-weight="700" font-size="12" fill="var(--ink)">{{ boomLabel }}</text>

        <!-- выноска: высота без гуська -->
        <line x1="225" y1="126" x2="225" y2="324" stroke="var(--ink)" stroke-width="1.2" />
        <line x1="219" y1="126" x2="231" y2="126" stroke="var(--ink)" stroke-width="1.2" />
        <line x1="219" y1="324" x2="231" y2="324" stroke="var(--ink)" stroke-width="1.2" />
        <g transform="rotate(-90 225 225)">
          <rect x="155" y="216" width="140" height="18" rx="4" fill="#fff" opacity=".8" />
          <text x="225" y="225" dy="-5" text-anchor="middle" font-family="var(--sans)" font-weight="700" font-size="12" fill="var(--ink)">{{ heightLabel }}</text>
        </g>
      </g>

      <!-- ============================================== 4 полуоси (50 т) === -->
      <g v-else>
        <rect x="300" y="222" width="30" height="42" rx="3" fill="var(--ink)" opacity=".85" />
        <rect x="260" y="248" width="280" height="44" rx="5" fill="#fff" stroke="var(--ink)" stroke-width="2.2" />
        <g stroke="var(--ink)" stroke-width="2.2">
          <circle cx="294" cy="324" r="20" fill="#fff" /><circle cx="294" cy="324" r="6.5" fill="var(--ink)" opacity=".7" stroke="none" />
          <circle cx="338" cy="324" r="20" fill="#fff" /><circle cx="338" cy="324" r="6.5" fill="var(--ink)" opacity=".7" stroke="none" />
          <circle cx="462" cy="324" r="20" fill="#fff" /><circle cx="462" cy="324" r="6.5" fill="var(--ink)" opacity=".7" stroke="none" />
          <circle cx="506" cy="324" r="20" fill="#fff" /><circle cx="506" cy="324" r="6.5" fill="var(--ink)" opacity=".7" stroke="none" />
        </g>
        <path d="M300 292 160 338" stroke="var(--ink)" stroke-width="3.5" stroke-linecap="round" />
        <path d="M500 292 600 338" stroke="var(--ink)" stroke-width="3.5" stroke-linecap="round" />
        <rect x="152" y="336" width="18" height="6" rx="2" fill="var(--ink)" />
        <rect x="592" y="336" width="18" height="6" rx="2" fill="var(--ink)" />
        <rect x="498" y="210" width="52" height="68" rx="6" fill="#fff" stroke="var(--ink)" stroke-width="2.2" />
        <rect x="507" y="222" width="26" height="22" rx="2" fill="var(--accent-2)" opacity=".35" stroke="var(--ink)" stroke-width="1.4" />
        <line x1="490" y1="248" x2="210" y2="80" stroke="var(--accent)" stroke-width="8" stroke-linecap="round" />
        <line x1="492.3" y1="244.7" x2="212.3" y2="76.7" stroke="#fff" stroke-width="1.4" opacity=".55" stroke-linecap="round" />
        <line x1="210" y1="80" x2="210" y2="160" stroke="var(--ink)" stroke-width="1.6" stroke-dasharray="3 4" />
        <path d="M204 160q6 14 12 0" fill="none" stroke="var(--ink)" stroke-width="2.2" stroke-linecap="round" />
        <!-- телескопический гусёк: прямое продолжение стрелы, засечки секций -->
        <line x1="210" y1="80" x2="180" y2="58" stroke="var(--ink)" stroke-width="4" stroke-linecap="round" />
        <line x1="200" y1="73" x2="204" y2="68" stroke="var(--ink)" stroke-width="1.5" />
        <line x1="190" y1="65" x2="194" y2="60" stroke="var(--ink)" stroke-width="1.5" />

        <!-- выноска: гусёк -->
        <rect x="40" y="62" width="150" height="28" rx="14" fill="#fff" stroke="var(--accent)" stroke-width="1.4" />
        <text x="115" y="81" text-anchor="middle" font-family="var(--sans)" font-weight="700" font-size="12" fill="var(--ink)">{{ jibLabel }}</text>

        <!-- выноска: стрела -->
        <circle cx="210" cy="80" r="3" fill="var(--accent)" />
        <line x1="210" y1="80" x2="240" y2="54" stroke="var(--ink)" stroke-width="1" stroke-dasharray="2 3" />
        <rect x="239" y="34" width="131" height="20" rx="4" fill="#fff" opacity=".85" />
        <text x="245" y="48" text-anchor="start" font-family="var(--sans)" font-weight="700" font-size="12" fill="var(--ink)">{{ boomLabel }}</text>

        <!-- выноска: высота без гуська -->
        <line x1="195" y1="80" x2="195" y2="324" stroke="var(--ink)" stroke-width="1.2" />
        <line x1="189" y1="80" x2="201" y2="80" stroke="var(--ink)" stroke-width="1.2" />
        <line x1="189" y1="324" x2="201" y2="324" stroke="var(--ink)" stroke-width="1.2" />
        <g transform="rotate(-90 195 202)">
          <rect x="125" y="193" width="140" height="18" rx="4" fill="#fff" opacity=".8" />
          <text x="195" y="202" dy="-5" text-anchor="middle" font-family="var(--sans)" font-weight="700" font-size="12" fill="var(--ink)">{{ heightLabel }}</text>
        </g>
      </g>

      <!-- ============================================== общие выноски === -->
      <!-- шасси/колёсная формула -->
      <rect x="20" y="20" width="196" height="32" rx="16" fill="#fff" stroke="var(--accent-2)" stroke-width="1.4" />
      <text x="118" y="41" text-anchor="middle" font-family="var(--sans)" font-weight="700" font-size="12" fill="var(--ink)">{{ chassisShort }}</text>

      <!-- опорный контур -->
      <template v-if="axles === 3">
        <line x1="220" y1="350" x2="560" y2="350" stroke="var(--ink)" stroke-width="1.2" />
        <line x1="220" y1="344" x2="220" y2="356" stroke="var(--ink)" stroke-width="1.2" />
        <line x1="560" y1="344" x2="560" y2="356" stroke="var(--ink)" stroke-width="1.2" />
        <rect x="286" y="360" width="208" height="20" rx="4" fill="#fff" opacity=".85" />
        <text x="390" y="374" text-anchor="middle" font-family="var(--sans)" font-weight="700" font-size="12" fill="var(--ink)">{{ footprintLabel }}</text>
      </template>
      <template v-else>
        <line x1="160" y1="350" x2="600" y2="350" stroke="var(--ink)" stroke-width="1.2" />
        <line x1="160" y1="344" x2="160" y2="356" stroke="var(--ink)" stroke-width="1.2" />
        <line x1="600" y1="344" x2="600" y2="356" stroke="var(--ink)" stroke-width="1.2" />
        <rect x="267" y="360" width="226" height="20" rx="4" fill="#fff" opacity=".85" />
        <text x="380" y="374" text-anchor="middle" font-family="var(--sans)" font-weight="700" font-size="12" fill="var(--ink)">{{ footprintLabel }}</text>
      </template>
    </svg>
  </div>
</template>

<style scoped>
.pma-wrap { overflow-x: auto; }
.pma { width: 100%; min-width: 600px; height: auto; display: block; }
</style>
