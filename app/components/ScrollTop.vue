<script setup lang="ts">
import { ArrowUpToLine } from 'lucide-vue-next'

const visible = ref(false)
const { ids } = useTrip()
let timer: number | undefined

function hide() {
  window.clearTimeout(timer)
  visible.value = false
}
function onScroll() {
  window.clearTimeout(timer)
  visible.value = window.scrollY > 300
  if (visible.value) timer = window.setTimeout(hide, 1000)
}
function goTop() {
  hide()
  window.scrollTo({
    top: 0,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'instant'
      : 'smooth',
  })
}
onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  hide()
})
</script>
<template>
  <button
    v-if="visible"
    type="button"
    class="scroll-top"
    :class="{ raised: ids.length }"
    aria-label="回到頂端"
    title="回到頂端"
    @click="goTop"
  >
    <ArrowUpToLine aria-hidden="true" />
  </button>
</template>
<style scoped>
.scroll-top {
  position: fixed;
  z-index: 6;
  right: clamp(16px, 3vw, 40px);
  bottom: calc(76px + env(safe-area-inset-bottom));
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--blue);
  color: white;
  box-shadow: 0 4px 16px #12365c40;
  border: 2px solid white;
}
.scroll-top svg {
  width: 24px;
  height: 24px;
}
.scroll-top:hover {
  background: #1052ac;
}
@media (max-width: 560px) {
  .scroll-top.raised {
    bottom: calc(142px + env(safe-area-inset-bottom));
  }
}
</style>
