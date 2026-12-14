<script setup>
// The hardware-store price tag: the visual motif used for every price in the app.
defineProps({
  amount: { type: String, required: true },
  suffix: { type: String, default: '' },
  tone: { type: String, default: 'tag' },
  size: { type: String, default: 'md' }
})
</script>

<template>
  <span class="tag" :class="[tone, size]">
    <span class="hole" aria-hidden="true"></span>
    <span class="amt">{{ amount }}</span><span v-if="suffix" class="sfx">{{ suffix }}</span>
  </span>
</template>

<style scoped>
.tag {
  --h: 30px;
  position: relative; display: inline-flex; align-items: baseline; gap: 2px;
  height: var(--h); line-height: var(--h); padding: 0 12px 0 22px;
  background: var(--tag); color: #2c2302;
  font-family: var(--display); font-weight: 700; font-size: 15px; white-space: nowrap;
  clip-path: polygon(12px 0, 100% 0, 100% 100%, 12px 100%, 0 50%);
  border-radius: 0 4px 4px 0;
}
.hole { position: absolute; left: 9px; top: 50%; width: 6px; height: 6px; margin-top: -3px; border-radius: 50%; background: var(--paper); box-shadow: inset 0 0 0 1.5px rgba(0,0,0,.25); }
.sfx { font-family: var(--body); font-weight: 600; font-size: 12px; opacity: .8; }
.moss { background: var(--moss); color: #fff; }
.moss .hole { background: #fff; }
.ink { background: var(--ink); color: #fff; }
.ink .hole { background: #fff; }
.sm { --h: 24px; font-size: 13px; padding: 0 9px 0 18px; clip-path: polygon(9px 0, 100% 0, 100% 100%, 9px 100%, 0 50%); }
.sm .hole { left: 7px; width: 5px; height: 5px; margin-top: -2.5px; }
.lg { --h: 40px; font-size: 21px; padding: 0 16px 0 28px; clip-path: polygon(15px 0, 100% 0, 100% 100%, 15px 100%, 0 50%); }
.lg .hole { left: 12px; width: 8px; height: 8px; margin-top: -4px; }
</style>
