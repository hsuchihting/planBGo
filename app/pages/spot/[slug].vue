<script setup lang="ts">
definePageMeta({ key: (route) => route.path })
const slug = useRoute().params.slug
const s = spots.find((x) => x.slug === slug)
if (!s) throw createError({ statusCode: 404 })
const { track } = useAnalytics()
const { data } = await useForecast()
const w = computed(() => data.value?.cities[s.city])
const nearby = spots
  .filter((x) => x.city === s.city && x !== s)
  .sort(
    (a, b) =>
      Math.hypot(a.lat - s.lat, a.lng - s.lng) -
      Math.hypot(b.lat - s.lat, b.lng - s.lng),
  )
  .slice(0, 3)
useSeoMeta({
  title: () =>
    s.name +
    '｜雨天交通與停車' +
    (w.value
      ? ' · ' + forecastText(w.value) + (data.value.demo ? '（示範）' : '')
      : ''),
  description: () =>
    s.summary +
    s.indoorNote +
    s.parkingNote +
    (w.value
      ? forecastText(w.value) + (data.value.demo ? '（示範）' : '')
      : ''),
})
schema({
  '@type': 'TouristAttraction',
  name: s.name,
  address: s.address,
  geo: { '@type': 'GeoCoordinates', latitude: s.lat, longitude: s.lng },
  description: s.summary,
  openingHours: s.openingHours,
  telephone: s.phone,
  isAccessibleForFree: s.isFree,
  offers: { '@type': 'Offer', description: s.ticketSummary },
})
const busy = ref(false),
  message = ref(''),
  lots = ref<any[]>([])
async function load() {
  busy.value = true
  try {
    track('parking_search', { spot_id: s.id, city: s.city })
    const res = await $fetch<any>('/api/parking/' + s.id)
    lots.value = res.lots
    message.value = lots.value.length
      ? '距離為直線估算，車位資料快取 5 分鐘。'
      : '500 公尺內暫無車位資料。'
  } catch {
    message.value = '目前無法查詢車位，請透過地圖確認附近停車場。'
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <main class="reader">
    <NuxtLink :to="'/rainy/' + s.city">{{ s.cityName }}雨天備案</NuxtLink> /
    {{ s.district }}
    <h1 class="mt-4">{{ s.name }}</h1>
    <p>{{ s.summary }}</p>
    <div class="flex gap-3 flex-wrap items-center">
      <AddSpot :spot="s" /><a
        class="chip"
        :href="maps(s)"
        target="_blank"
        rel="noopener"
        >Google 地圖導航 ↗</a
      >
    </div>
    <img :src="s.image" :alt="s.name" width="840" height="560" />
    <p v-if="w">
      {{ forecastText(w)
      }}<span v-if="w.weekendMaxPop === null"> · 週末預報待發布</span>
      {{ data.demo ? '（示範預報）' : '' }}
      {{ w.isRainyAlert ? '· 留意降雨' : '' }}
    </p>
    <h2>{{ indoor[s.indoorLevel] }} · 建議停留 {{ duration(s) }}</h2>
    <p>{{ s.indoorNote }}{{ s.rainyTips }}</p>
    <p>
      地址 ｜ {{ s.address }}<br />開放 ｜ {{ s.openingHours }}<br />票價 ｜
      {{ s.ticketSummary }}<br /><a v-if="s.phone" :href="'tel:' + s.phone"
        >電話 ｜ {{ s.phone }}</a
      >
    </p>
    <h2>停車與交通建議</h2>
    <p>{{ s.parkingNote }}</p>
    <button class="chip mb-3" :disabled="busy" @click="load">
      {{ busy ? '查詢中…' : '查看附近即時車位' }}
    </button>
    <p role="status">{{ message }}</p>
    <div v-for="lot in lots" class="row">
      {{ lot.name }}（{{ lot.distance }} m）剩餘 {{ lot.available ?? '未知' }} /
      {{ lot.total ?? '未知' }}
    </div>
    <AdSlot />
    <h2>午餐怎麼安排？</h2>
    <p>{{ s.nearbyFoodSummary }}</p>
    <AdSlot />
    <h2>周邊順遊推薦</h2>
    <NuxtLink v-for="n in nearby" class="block py-2" :to="'/spot/' + n.slug"
      >{{ n.name }} · {{ n.district }} →</NuxtLink
    >
  </main>
</template>
