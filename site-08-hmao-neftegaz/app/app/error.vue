<script setup lang="ts">
defineProps<{ error: { statusCode: number; message?: string } }>()
useHead({ title: 'Страница не найдена — KRAN-YUGRA' })
</script>

<template>
  <div>
    <header class="nav">
      <div class="nav__row wrap">
        <NuxtLink class="brand" to="/">KRAN-YUGRA</NuxtLink>
      </div>
    </header>
    <main>
      <section class="section wrap" style="text-align:center">
        <span class="eyebrow">{{ error.statusCode }}</span>
        <h1 style="font-size:clamp(1.8rem,4vw,2.6rem);margin-top:14px">Такой страницы нет</h1>
        <p style="color:var(--muted);margin-top:14px;max-width:60ch;margin-inline:auto">Возможно, ссылка устарела или в адресе опечатка. Вот что точно есть на сайте:</p>
        <!-- Волна 16: ссылки ведут на действующие разделы, а не на 301-заглушки
             от прежней структуры — страница 404 обязана быть выходом, а не ещё
             одним перенаправлением. -->
        <div class="links404">
          <NuxtLink class="btn" to="/">Панель сезона</NuxtLink>
          <NuxtLink class="btn" to="/zimniki/">Зимники и ступени</NuxtLink>
          <NuxtLink class="btn" to="/napravleniya/">Направления</NuxtLink>
          <NuxtLink class="btn" to="/faq/">Вопросы</NuxtLink>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.nav { border-bottom: 1px solid var(--line); }
.nav__row { height: 76px; display: flex; align-items: center; }
.brand { font-family: var(--display); font-weight: 700; font-size: 1.1rem; text-decoration: none; color: var(--accent-2); }
.links404 { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; margin-top: 30px; }
</style>
