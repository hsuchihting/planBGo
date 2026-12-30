<script setup lang="ts">
import { MapPinned, Route, BookOpen } from 'lucide-vue-next'
const trip = useTrip()
const route = useRoute()
const cfg = useRuntimeConfig().public
const origin = cfg.site || useRequestURL().origin
onMounted(trip.restore)
watch(
  () => route.path,
  () => (trip.open.value = false),
)
useHead(() => ({
  titleTemplate: (t) => (t ? t + '｜PlanBGo' : 'PlanBGo'),
  link: [{ rel: 'canonical', href: origin + route.path }],
  script: cfg.ads
    ? [
        {
          async: true,
          crossorigin: 'anonymous',
          src:
            'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' +
            cfg.ads,
        },
      ]
    : [],
}))
</script>
<template>
  <header>
    <div class="wrap flex items-center justify-between">
      <NuxtLink to="/" class="brand"
        ><img src="/logo.svg" width="41" height="41" alt="" />PlanB<span
          >Go</span
        ></NuxtLink
      >
      <nav class="flex items-center">
        <NuxtLink to="/#explore"><MapPinned />探索景點</NuxtLink
        ><NuxtLink to="/#guides"><BookOpen />雨天攻略</NuxtLink>
        <button class="my" @click="trip.open.value = true">
          <Route />我的行程 <b>{{ trip.ids.value.length }}</b>
        </button>
      </nav>
    </div>
  </header>
  <NuxtPage />
  <footer class="wrap flex flex-wrap gap-5">
    <NuxtLink to="/">PlanBGo</NuxtLink><NuxtLink to="/about">關於我們</NuxtLink
    ><NuxtLink to="/privacy">隱私權政策</NuxtLink
    ><NuxtLink to="/contact">聯絡我們</NuxtLink>
  </footer>
  <TripDrawer /><ScrollTop />
</template>
