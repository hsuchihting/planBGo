<script setup lang="ts">
import { Copy, Trash2 } from 'lucide-vue-next'
const props = defineProps<{ list: string[]; editable?: boolean }>()
const { toggle, save, open } = useTrip()
const { track } = useAnalytics()
const rows = computed(() =>
  schedule(props.list.map((id) => spots.find((s) => s.id === id)!)),
)
const copied = ref(''),
  fallback = ref('')
watch(rows, () => {
  copied.value = ''
  fallback.value = ''
})
async function copy() {
  const url = location.origin + '/trip?spots=' + props.list.join(',')
  const text = [
    rows.value.some((r) => r.time === '另日')
      ? '☔ PlanBGo 分日行程'
      : '☔ PlanBGo 雨天一日遊',
    ...rows.value.map((r) => r.time + ' ' + r.name),
    url,
  ].join('\n')
  try {
    await navigator.clipboard.writeText(text)
    copied.value = '已複製，貼到 LINE 分享吧'
    track('share', {
      method: 'clipboard',
      content_type: 'itinerary',
      item_id: props.list.join(','),
    })
  } catch {
    fallback.value = text
    track('share', {
      method: 'manual_copy',
      content_type: 'itinerary',
      item_id: props.list.join(','),
    })
  }
}
function adoptTrip() {
  save(props.list)
  open.value = true
  track('load_shared_itinerary', { spot_count: props.list.length })
}
</script>
<template>
  <div v-if="rows.length">
    <p v-if="rows.some((r) => r.time === '另日')">
      部分景點相隔超過 100 公里或需跨島，已分日顯示。
    </p>
    <div class="row" v-for="r in rows">
      <b>{{ r.time }}</b>
      <div>
        <NuxtLink
          v-if="r.spot"
          :to="'/spot/' + r.spot.slug"
          @click="open = false"
          >{{ r.name }}</NuxtLink><strong v-else>{{ r.name }}</strong
        ><small class="block">{{ r.note }}</small>
      </div>
      <button
        v-if="editable && r.spot"
        @click="toggle(r.spot.id)"
        aria-label="移除景點"
      >
        <Trash2 />
      </button>
    </div>
    <p>移動時間為估算，請確認當日營業時間與交通。</p>
    <button class="primary my-4" @click="copy">
      <Copy />{{ copied || '複製 LINE 分享文案' }}
    </button>
    <textarea
      class="w-full h-40"
      v-if="fallback"
      readonly
      :value="fallback"
      @focus="($event.target as HTMLTextAreaElement).select()"
    />
    <button v-if="!editable" class="chip" @click="adoptTrip">
      用此行程取代我的行程
    </button>
  </div>
  <div v-else class="py-8">
    <p>還沒有景點，挑選 1–4 個喜歡的地方吧！</p>
    <NuxtLink class="primary mt-4" to="/#explore" @click="open = false"
      >探索景點</NuxtLink
    >
  </div>
</template>
