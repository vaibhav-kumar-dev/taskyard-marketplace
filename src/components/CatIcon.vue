<script setup>
import { computed } from 'vue'
import { Hammer, Wrench, Truck, Sprout, Sparkles, Drill, Shovel, SprayCan, Boxes, Package } from 'lucide-vue-next'
const MAP = { Hammer, Wrench, Truck, Sprout, Sparkles, Drill, Shovel, SprayCan, Boxes }
const props = defineProps({ name: { type: String, required: true }, size: { type: Number, default: 18 } })
const comp = computed(() => MAP[props.name] || Package)
</script>

<template>
  <component :is="comp" :size="size" stroke-width="1.8" aria-hidden="true" />
</template>
