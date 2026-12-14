<script setup>
import { Star } from 'lucide-vue-next'
defineProps({ rating: { type: Number, required: true }, count: { type: Number, default: null } })
</script>

<template>
  <span class="stars" :aria-label="`Rated ${rating} out of 5`">
    <Star :size="14" fill="currentColor" stroke-width="0" class="star" />
    <b>{{ rating ? rating.toFixed(1) : 'New' }}</b>
    <span v-if="count !== null && rating" class="muted">({{ count }})</span>
  </span>
</template>

<style scoped>
.stars { display: inline-flex; align-items: center; gap: 4px; font-size: 14px; }
.star { color: #d39b0c; }
</style>
