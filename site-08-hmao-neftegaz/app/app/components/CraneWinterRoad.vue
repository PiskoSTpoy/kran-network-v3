<script setup lang="ts">
/* =============================================================================
   CraneWinterRoad — line-art иллюстрация крана-вездехода на зимней дороге.

   Раздел #massa разбирает разницу между массой машины и грузоподъёмностью —
   картинка не иллюстрирует конкретную цифру (в отличие от StupeniLadder),
   а держит эстетику «лёд и пламя» рядом с текстом: контурный лёд снизу
   холодным синим, машина — тёплым янтарным акцентом поверх чернильного
   контура. Чисто декоративно, поэтому aria-hidden; факты остаются в prose.
   ============================================================================= */
</script>

<template>
  <svg
    class="cwr"
    viewBox="0 0 520 300"
    preserveAspectRatio="xMidYMid meet"
    role="img"
    aria-hidden="true"
    focusable="false"
  >
    <!-- зимнее солнце -->
    <circle cx="466" cy="46" r="22" fill="var(--accent)" opacity=".14" />
    <circle cx="466" cy="46" r="22" fill="none" stroke="var(--accent)" stroke-width="1.2" opacity=".5" />

    <!-- тёплое свечение техники -->
    <ellipse cx="300" cy="150" rx="130" ry="96" fill="var(--accent)" opacity=".07" />

    <!-- тайга на горизонте -->
    <g fill="var(--ink)" opacity=".16">
      <path d="M30 258 24 240 36 240Z M30 246 22 224 38 224Z" />
      <path d="M64 258 58 244 70 244Z M64 248 57 230 71 230Z" />
    </g>

    <!-- лёд -->
    <rect x="0" y="258" width="520" height="42" fill="#D7E6EC" />
    <line x1="0" y1="258" x2="520" y2="258" stroke="#fff" stroke-width="1.5" opacity=".7" />
    <g stroke="var(--accent-2)" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".45">
      <path d="M36 266 56 273 46 281" />
      <path d="M424 271 449 267 464 276" />
    </g>

    <!-- дорога, накатанная по льду -->
    <polygon points="66,258 460,258 430,296 96,296" fill="#EFF6F9" opacity=".9" />
    <line x1="112" y1="276" x2="412" y2="276" stroke="#B9C7CE" stroke-width="3" stroke-dasharray="14 10" stroke-linecap="round" />

    <!-- холодная тень под машиной -->
    <ellipse cx="292" cy="262" rx="168" ry="9" fill="var(--ink)" opacity=".08" />

    <!-- противовес -->
    <rect x="171" y="166" width="27" height="36" rx="3" fill="var(--ink)" opacity=".85" />

    <!-- шасси -->
    <rect x="185" y="186" width="200" height="40" rx="5" fill="#fff" stroke="var(--ink)" stroke-width="2.2" />
    <circle cx="228" cy="258" r="18" fill="#fff" stroke="var(--ink)" stroke-width="2.2" />
    <circle cx="228" cy="258" r="6" fill="var(--ink)" opacity=".7" />
    <circle cx="272" cy="258" r="18" fill="#fff" stroke="var(--ink)" stroke-width="2.2" />
    <circle cx="272" cy="258" r="6" fill="var(--ink)" opacity=".7" />
    <circle cx="355" cy="258" r="18" fill="#fff" stroke="var(--ink)" stroke-width="2.2" />
    <circle cx="355" cy="258" r="6" fill="var(--ink)" opacity=".7" />

    <!-- опоры -->
    <g stroke="var(--ink)" stroke-width="3" stroke-linecap="round">
      <path d="M215 222 205 258" />
      <path d="M345 222 365 258" />
    </g>
    <rect x="197" y="256" width="16" height="5" rx="2" fill="var(--ink)" />
    <rect x="359" y="256" width="16" height="5" rx="2" fill="var(--ink)" />

    <!-- кабина -->
    <rect x="352" y="150" width="48" height="62" rx="6" fill="#fff" stroke="var(--ink)" stroke-width="2.2" />
    <rect x="360" y="162" width="24" height="20" rx="2" fill="var(--accent-2)" opacity=".35" stroke="var(--ink)" stroke-width="1.4" />

    <!-- стрела: тёплый янтарный акцент поверх холодного контура машины -->
    <line x1="335" y1="186" x2="150" y2="60" stroke="var(--accent)" stroke-width="7" stroke-linecap="round" />
    <line x1="337.3" y1="182.7" x2="152.3" y2="56.7" stroke="#fff" stroke-width="1.4" opacity=".55" stroke-linecap="round" />

    <!-- грузовой трос и крюк -->
    <line x1="150" y1="60" x2="150" y2="140" stroke="var(--ink)" stroke-width="1.6" stroke-dasharray="3 4" />
    <path d="M144 140q6 14 12 0" fill="none" stroke="var(--ink)" stroke-width="2.2" stroke-linecap="round" />
  </svg>
</template>

<style scoped>
.cwr { width: 100%; height: auto; display: block; }
</style>
