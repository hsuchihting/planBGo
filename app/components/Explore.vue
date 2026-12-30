<script setup lang="ts">
import {
  Compass,
  MapPin,
  Users,
  House,
  SquareParking,
  ChevronDown,
  RotateCcw,
  ArrowDownWideNarrow,
} from 'lucide-vue-next'
const props = defineProps<{ items: Spot[]; local?: boolean }>()
const { track } = useAnalytics()
const fields = [
  ['全部縣市', MapPin, cities],
  ['同行對象', Users, people],
  ['室內程度', House, indoor],
  ['停車條件', SquareParking, parking],
] as const
const f = ref(['', '', '', ''])
const free = ref(false),
  sort = ref(''),
  limit = ref(9)
watch(
  [f, free, sort],
  () => {
    limit.value = 9
    if (f.value.some(Boolean) || free.value || sort.value)
      track('spot_filter', {
        city: f.value[0],
        audience: f.value[1],
        indoor_level: f.value[2],
        parking: f.value[3],
        free_only: free.value,
        sort: sort.value,
      })
  },
  { deep: true },
)
function reset() {
  f.value = ['', '', '', '']
  free.value = false
  sort.value = ''
}
const results = computed(() => {
  const [city, aud, inside, park] = f.value
  const list = props.items.filter(
    (s) =>
      (!city || s.city === city) &&
      (!aud || s.audiences.includes(aud)) &&
      (!inside || inside === s.indoorLevel) &&
      (!park || park === s.parkingLevel) &&
      (!free.value || s.isFree),
  )
  if (sort.value)
    list.sort(
      (a, b) =>
        (a.stayDurationMinutes - b.stayDurationMinutes) *
        (sort.value === 'short' ? 1 : -1),
    )
  return list
})
</script>
<template>
  <section class="wrap catalog" id="explore">
    <div class="flex items-center justify-between">
      <h2>
        <Compass />探索景點 <small>{{ results.length }} 個景點</small>
      </h2>
      <label class="pick sort"
        ><ArrowDownWideNarrow /><select aria-label="排序" v-model="sort">
          <option value="">推薦排序</option>
          <option value="short">停留最短</option>
          <option value="long">停留最長</option></select
        ><ChevronDown
      /></label>
    </div>
    <div class="filters">
      <template v-for="([label, icon, opts], i) in fields"
        ><label v-if="!local || i" class="pick" :class="{ selected: f[i] }"
          ><component :is="icon" /><select :aria-label="label" v-model="f[i]">
            <option value="">{{ label }}</option>
            <template v-if="i === 0"
              ><optgroup
                v-for="(keys, region) in regions"
                :key="region"
                :label="region"
              >
                <option v-for="key in keys" :key="key" :value="key">
                  {{ cities[key] }}
                </option>
              </optgroup></template
            >
            <option v-else v-for="(v, k) in opts" :value="k">
              {{ v }}
            </option></select
          ><ChevronDown /></label
      ></template>
      <label class="check"
        ><input type="checkbox" v-model="free" />免門票</label
      >
      <button class="reset" @click="reset"><RotateCcw />重設</button>
    </div>
    <div class="cards">
      <template v-for="(spot, i) in results.slice(0, limit)" :key="spot.id"
        ><SpotCard :spot="spot" :eager="i < 3" /><AdSlot
          v-if="i % 3 === 2"
          feed
      /></template>
    </div>
    <p v-if="!results.length" class="my-10 text-center">
      目前沒有符合的景點，試試放寬篩選條件。
    </p>
    <button
      v-if="limit < results.length"
      class="chip mx-auto mt-8"
      @click="limit += 9"
    >
      載入更多景點 <ChevronDown />
    </button>
  </section>
</template>
