<script setup lang="ts">
const route = useRoute()
const list = computed(() => valid(String(route.query.spots || '').split(',')))
useSeoMeta({ title: '雨天行程', robots: 'noindex,follow' })
</script>
<template>
  <main class="reader">
    <h1>雨天行程</h1>
    <Itinerary :list="list" />
  </main>
</template>
