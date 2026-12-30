<script setup lang="ts">
import { Sparkles, ArrowRight, CloudRain } from 'lucide-vue-next'
const { data: w } = await useForecast()
const rainy = computed(() =>
  Object.keys(cities).filter((k) => w.value?.cities[k]?.isRainyAlert),
)
const period = computed(() => forecastPeriod(w.value))
const peak = computed(() =>
  Math.max(
    ...Object.values<any>(w.value?.cities || {}).map((x) =>
      period.value === '今日' ? x.todayPop : x.weekendMaxPop,
    ),
  ),
)
const label = computed(() =>
  peak.value >= 0
    ? period.value +
      '降雨機率最高 ' +
      peak.value +
      '%' +
      (w.value?.demo ? '（示範）' : '')
    : '週末室內景點推薦',
)
useSeoMeta({
  title: () => '台灣雨天備案｜' + label.value,
  description: () =>
    label.value +
    '，精選全台 22 縣市 ' +
    spots.length +
    ' 個室內景點，依同行對象與停車需求安排一日遊。',
})
</script>
<template>
  <main>
    <section class="sky">
      <div class="wrap hero">
        <div class="intro">
          <div class="badge">
            <CloudRain v-if="rainy.length" /><Sparkles v-else />{{
              rainy.length
                ? '防雨提醒 · ' + rainy.length + ' 縣市留意降雨'
                : '週末出遊靈感'
            }}
          </div>
          <h1>下雨天，<span>去哪玩？</span></h1>
          <p>探索全台 22 縣市室內景點，一鍵安排雨天好行程。</p>
        </div>
        <img
          src="/weekend.svg"
          width="620"
          height="265"
          alt="黃傘小鴨漫步雨中的台灣街景"
        />
      </div>
      <WeatherBoard :weather="w" />
    </section>
    <Explore :items="spots" />
    <section id="guides" class="wrap guide">
      <h2>各縣市雨天攻略</h2>
      <div v-for="(keys, region) in regions" :key="region" class="guide-row">
        <strong>{{ region }}</strong><NuxtLink
          class="chip"
          v-for="key in keys"
          :key="key"
          :to="'/rainy/' + key"
          >{{ cities[key] }} <ArrowRight
        /></NuxtLink>
      </div>
    </section>
  </main>
</template>
