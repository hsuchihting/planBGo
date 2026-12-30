<script setup lang="ts">
import { Check, Plus } from 'lucide-vue-next'
defineProps<{ spot: Spot }>()
const { ids, toggle } = useTrip()
</script>
<template>
  <button
    class="primary"
    :class="{ added: ids.includes(spot.id) }"
    :aria-pressed="ids.includes(spot.id)"
    @click="toggle(spot.id)"
  >
    <Check v-if="ids.includes(spot.id)" /><Plus v-else />{{
      ids.includes(spot.id) ? '已加入' : '加入行程'
    }}
  </button>
</template>
