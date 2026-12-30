<script setup lang="ts">
const props = defineProps<{ feed?: boolean }>()
const cfg = useRuntimeConfig().public
const slotId = props.feed ? cfg.feed : cfg.article
const enabled = cfg.ads && slotId && (!props.feed || cfg.layout)
const preview = import.meta.dev && useRoute().query.ads === '1'
onMounted(() => {
  if (enabled) ((window as any).adsbygoogle ||= []).push({})
})
</script>
<template>
  <aside v-if="enabled || preview" class="ad">
    廣告<ins
      v-if="enabled"
      class="adsbygoogle block"
      :data-ad-client="cfg.ads"
      :data-ad-slot="slotId"
      :data-ad-format="feed ? 'fluid' : 'auto'"
      :data-ad-layout-key="feed ? cfg.layout : undefined"
      data-full-width-responsive="true"
    />
  </aside>
</template>
