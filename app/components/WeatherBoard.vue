<script setup lang="ts">
import {
  CalendarDays,
  Droplet,
  CloudRain,
  CloudSun,
  CloudRainWind,
  CloudDrizzle,
} from 'lucide-vue-next'
defineProps<{ weather: any }>()
const region = ref<keyof typeof regions>('北部')
</script>
<template>
  <section class="board wrap">
    <div class="flex items-center justify-between mb-4">
      <h2><CalendarDays />本週末降雨機率</h2>
      <small>{{
        weather?.demo
          ? '示範預報 · 非即時資料'
          : weather?.updatedAt
            ? '氣象署 · ' +
              new Date(weather.updatedAt).toLocaleString('zh-TW', {
                timeZone: 'Asia/Taipei',
                month: 'numeric',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              }) +
              ' 更新'
            : '暫無預報'
      }}</small>
    </div>
    <div class="regions" aria-label="選擇預報區域">
      <button
        v-for="(_, label) in regions"
        :key="label"
        :aria-pressed="region === label"
        @click="region = label"
      >
        {{ label }}
      </button>
    </div>
    <div
      class="forecast"
      :class="{ compact: regions[region].length === 6 }"
      :style="{ '--count': regions[region].length }"
    >
      <NuxtLink
        v-for="key in regions[region]"
        :key="key"
        :to="'/rainy/' + key"
        class="city"
      >
        <template v-for="w in [weather?.cities?.[key]]">
          <component
            :is="
              !w
                ? Droplet
                : w.weekendMaxPop < 50
                  ? CloudSun
                  : w.weekendMaxPop >= 85
                    ? CloudRainWind
                    : w.weekendMaxPop >= 75
                      ? CloudRain
                      : CloudDrizzle
            "
            :class="{ sun: w?.weekendMaxPop < 50 }"
          />
          <div>
            <strong>{{ cities[key] }}</strong>
            <div class="pop" :class="{ low: w?.weekendMaxPop < 50 }">
              {{ w ? w.weekendMaxPop + '%' : '—' }}
            </div>
          </div>
        </template></NuxtLink
      >
    </div>
  </section>
</template>
