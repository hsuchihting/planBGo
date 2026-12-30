<script setup lang="ts">
import {
  CalendarDays,
  Droplet,
  CloudRain,
  CloudSun,
  CloudRainWind,
  CloudDrizzle,
} from 'lucide-vue-next'
const props = defineProps<{ weather: any }>()
const period = computed(() => forecastPeriod(props.weather))
const pop = (w: any) =>
  period.value === '今日' ? w?.todayPop : w?.weekendMaxPop
const region = ref<keyof typeof regions>('北部')
</script>
<template>
  <section class="board wrap">
    <div class="flex items-center justify-between mb-4">
      <h2>
        <CalendarDays />{{
          period === '週末已發布時段' ? '週末' : period
        }}降雨機率
      </h2>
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
    <small v-if="period === '今日'" class="block mb-3"
      >週末降雨機率尚未發布，目前顯示今日預報。</small
    >
    <small v-else-if="period === '週末已發布時段'" class="block mb-3"
      >僅統計氣象署已發布的週末時段。</small
    >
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
                : pop(w) < 50
                  ? CloudSun
                  : pop(w) >= 85
                    ? CloudRainWind
                    : pop(w) >= 75
                      ? CloudRain
                      : CloudDrizzle
            "
            :class="{ sun: pop(w) < 50 }"
          />
          <div>
            <strong>{{ cities[key] }}</strong>
            <div class="pop" :class="{ low: pop(w) < 50 }">
              {{ w ? pop(w) + '%' : '—' }}
            </div>
          </div>
        </template></NuxtLink
      >
    </div>
  </section>
</template>
