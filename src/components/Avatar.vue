<script setup>
defineProps({ user: { type: Object, required: true }, size: { type: Number, default: 40 } })
</script>

<template>
  <span class="av" :style="{ width: size + 'px', height: size + 'px', fontSize: size * 0.38 + 'px', background: `hsl(${user.hue} 38% 88%)`, color: `hsl(${user.hue} 45% 26%)` }" aria-hidden="true">
    {{ user.initials }}
  </span>
</template>

<style scoped>
.av { display: inline-grid; place-items: center; border-radius: 50%; font-weight: 700; flex: none; letter-spacing: .02em; }
</style>
