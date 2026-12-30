<script setup lang="ts">
import {
  MapPin,
  Clock3,
  Navigation,
  House,
  SquareParking,
  Ticket,
} from 'lucide-vue-next'
defineProps<{ spot: Spot; eager: boolean }>()
</script>
<template>
  <article class="card">
    <NuxtLink :to="'/spot/' + spot.slug" class="block">
      <div class="photo">
        <img
          :src="spot.image"
          width="840"
          height="560"
          :loading="eager ? 'eager' : 'lazy'"
          :alt="spot.name"
        /><span><MapPin />{{ spot.cityName }} · {{ spot.district }}</span>
      </div>
      <div class="info">
        <h3>{{ spot.name }}</h3>
        <div class="tags">
          <span><House />{{ indoor[spot.indoorLevel] }}</span
          ><span><SquareParking />{{ parking[spot.parkingLevel] }}</span
          ><span v-if="spot.isFree"><Ticket />免費</span>
        </div>
        <p>{{ spot.summary }}</p>
      </div></NuxtLink
    >
    <div class="actions">
      <small><Clock3 />{{ duration(spot) }}</small
      ><a
        :href="maps(spot)"
        target="_blank"
        rel="noopener"
        :aria-label="'導航至' + spot.name"
        ><Navigation />導航</a
      ><AddSpot :spot="spot" />
    </div>
  </article>
</template>
