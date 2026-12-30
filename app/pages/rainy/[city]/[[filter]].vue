<script setup lang="ts">
import { guides } from '~/data/guides'
definePageMeta({ key: (route) => route.path })
const route = useRoute(),
  city = String(route.params.city) as keyof typeof cities,
  filter = String(route.params.filter || '')
const options = { ...people, free: '免費' } as Record<string, string>
if (!Object.hasOwn(cities, city) || (filter && !Object.hasOwn(options, filter)))
  throw createError({ statusCode: 404 })
const name = cities[city],
  guide = guides[city]
const all = spots.filter((s) => s.city === city)
const list = all.filter(
  (s) =>
    !filter || (filter === 'free' ? s.isFree : s.audiences.includes(filter)),
)
const { data } = await useForecast()
const weather = computed(() => data.value?.cities[city])
const title = name + (filter ? options[filter] + '室內景點' : '雨天備案')
const forecast = computed(() =>
  weather.value
    ? forecastText(weather.value) + (data.value?.demo ? '（示範）' : '')
    : '週末出遊指南',
)
const first = list[0]!,
  second = list
    .filter(
      (s) =>
        s !== first && (city !== 'lienchiang' || s.district === first.district),
    )
    .sort(
      (a, b) =>
        Math.hypot(a.lat - first.lat, a.lng - first.lng) -
        Math.hypot(b.lat - first.lat, b.lng - first.lng),
    )[0]
const pair = [first, second].filter(Boolean)
const faq = [
  [
    '下雨天帶小孩去哪裡？',
    '推薦' +
      all
        .filter((s) => s.audiences.includes('kids'))
        .slice(0, 2)
        .map((s) => s.name)
        .join('、') +
      '。先看孩子對哪個主題有興趣，選一館當主行程，保留午睡與換衣時間。',
  ],
  [
    '有哪些免門票的選擇？',
    all
      .filter((s) => s.isFree)
      .slice(0, 3)
      .map((s) => s.name)
      .join('、') +
      '可列入免費清單。特展、材料費及預約活動可能另計，請在出門前查看場館公告。',
  ],
  [
    '全室內代表從下車就不淋雨嗎？',
    '全室內指主要參觀活動有遮蔽。從停車場、公車站或車站到入口仍可能需要走過露天區域，請隨身帶傘，並確認無障礙通道位置。',
  ],
]
schema({
  '@type': 'FAQPage',
  mainEntity: faq.map(([name, text]) => ({
    '@type': 'Question',
    name,
    acceptedAnswer: { '@type': 'Answer', text },
  })),
})
useSeoMeta({
  title: () =>
    title + '｜' + forecast.value + '，精選 ' + list.length + ' 個景點',
  description: () =>
    forecast.value +
    '，' +
    title +
    '推薦 ' +
    pair.map((s) => s.name).join('、') +
    '。' +
    guide[0],
})
</script>
<template>
  <main>
    <section class="bg-sky-100 py-9">
      <div class="wrap">
        <h1>{{ title }}</h1>
        <div class="my-4" v-if="weather">
          <b v-if="weather.isRainyAlert">☔ 雨天備案提醒 · </b
          ><span v-if="weather.weekendMaxPop !== null"
            >今日 {{ weather.todayPop }}% · </span
          >{{ forecast
          }}<span v-if="weather.weekendMaxPop === null"> · 週末預報待發布</span>
          · {{ weather.minTemp }}–{{ weather.maxTemp }}°C
          {{ weather.weatherDesc
          }}<small v-if="data.updatedAt" class="block"
            >預報更新於
            {{
              new Date(data.updatedAt).toLocaleString('zh-TW', {
                timeZone: 'Asia/Taipei',
              })
            }}</small
          >
        </div>
        <p v-else class="my-4">暫無預報，出發前請查看氣象署資訊。</p>
        <div class="flex flex-wrap gap-2">
          <NuxtLink class="chip" :to="'/rainy/' + city">全部</NuxtLink
          ><NuxtLink
            class="chip"
            v-for="(label, key) in options"
            :to="'/rainy/' + city + '/' + key"
            >{{ label }}</NuxtLink
          >
        </div>
        <NuxtLink
          class="inline-block mt-5 font-bold text-blue-700"
          :to="'/trip?spots=' + pair.map((s) => s.id).join(',')"
          >推薦路線 ｜ {{ pair.map((s) => s.name).join(' → ') }} ↗</NuxtLink
        >
      </div>
    </section>
    <Explore :items="list" local />
    <section class="guide reader">
      <h2>{{ guide[0] }}</h2>
      <p v-for="p in guide.slice(1)">{{ p }}</p>
      <h2>{{ name }}雨天出遊常見問題</h2>
      <template v-for="[q, a] in faq"
        ><h3>{{ q }}</h3>
        <p>{{ a }}</p></template
      >
    </section>
  </main>
</template>
