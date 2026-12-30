<script setup lang="ts">
const route = useRoute()
const list = computed(() => valid(String(route.query.spots || '').split(',')))
useSeoMeta({ title: '雨天一日遊行程', robots: 'noindex,follow' })
</script>
<template>
  <main class="reader">
    <h1>雨天一日遊</h1>
    <Itinerary :list="list" />
  </main>
</template>
