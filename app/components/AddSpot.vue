<script setup lang="ts">
import { Check, Plus } from 'lucide-vue-next'
const { ids, toggle } = useTrip()
const { track } = useAnalytics()
const props = defineProps<{ spot: Spot }>()
function toggleSpot() {
  const added = !ids.value.includes(props.spot.id)
  toggle(props.spot.id)
  if (added && ids.value.includes(props.spot.id))
    track('add_to_itinerary', { spot_id: props.spot.id, city: props.spot.city })
  else if (!added)
    track('remove_from_itinerary', {
      spot_id: props.spot.id,
      city: props.spot.city,
    })
}
</script>
<template>
  <button
    class="primary"
    :class="{ added: ids.includes(spot.id) }"
    :aria-pressed="ids.includes(spot.id)"
    @click="toggleSpot"
  >
    <Check v-if="ids.includes(spot.id)" /><Plus v-else />{{
      ids.includes(spot.id) ? '已加入' : '加入行程'
    }}
  </button>
</template>
