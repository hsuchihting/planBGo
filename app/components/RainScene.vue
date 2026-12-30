<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue";

type Splash = { id: number; x: number; y: number };
const splashes = ref<Splash[]>([]);
const timers = new Set<ReturnType<typeof setTimeout>>();
let nextId = 0;

function makeSplash(event: PointerEvent) {
  const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
  const splash = {
    id: nextId++,
    x: ((event.clientX - box.left) / box.width) * 100,
    y: ((event.clientY - box.top) / box.height) * 100,
  };
  splashes.value.push(splash);
  if (splashes.value.length > 8) splashes.value.shift();

  const timer = setTimeout(() => {
    splashes.value = splashes.value.filter((item) => item.id !== splash.id);
    timers.delete(timer);
  }, 650);
  timers.add(timer);
}

onBeforeUnmount(() => timers.forEach(clearTimeout));
</script>

<template>
  <div class="rain-scene" @pointerdown="makeSplash">
    <img
      src="/weekend.svg"
      width="620"
      height="265"
      alt="黃傘小鴨漫步雨中的台灣街景"
      draggable="false"
    />
    <span
      v-for="splash in splashes"
      :key="splash.id"
      class="splash"
      aria-hidden="true"
      :style="{ left: splash.x + '%', top: splash.y + '%' }"
    />
  </div>
</template>

<style scoped>
.rain-scene {
  position: relative;
  overflow: hidden;
  line-height: 0;
  touch-action: manipulation;
  cursor: pointer;
}

.rain-scene img {
  display: block;
  width: 100%;
  height: auto;
}

.splash {
  position: absolute;
  width: 9px;
  height: 9px;
  border: 2px solid #5aa8ca;
  border-radius: 50%;
  pointer-events: none;
  transform: translate(-50%, -50%) scale(0.2);
  animation: splash-out 650ms ease-out forwards;
}

@keyframes splash-out {
  35% {
    opacity: 0.9;
  }
  to {
    opacity: 0;
    transform: translate(-50%, -50%) scale(5.5);
  }
}

@media (prefers-reduced-motion: reduce) {
  .splash {
    animation-duration: 1ms;
  }
}
</style>
