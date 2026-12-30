<script setup lang="ts">
import { X, Route } from 'lucide-vue-next'
const { ids, open } = useTrip(),
  dialog = ref<HTMLDialogElement>()
watch(open, (v) => (v ? dialog.value?.showModal() : dialog.value?.close()))
</script>
<template>
  <button
    class="primary floating"
    v-if="ids.length && !open"
    @click="open = true"
  >
    <Route />已選 {{ ids.length }} 個景點 ｜ 查看一日遊路線
  </button>
  <dialog ref="dialog" @close="open = false" @click.self="open = false">
    <div class="p-6">
      <button class="float-right p-1" aria-label="關閉" @click="open = false">
        <X />
      </button>
      <h2>我的行程</h2>
      <p v-if="ids.length === 4">已達 4 個景點上限，移除後即可新增。</p>
      <Itinerary :list="ids" editable />
    </div>
  </dialog>
</template>
