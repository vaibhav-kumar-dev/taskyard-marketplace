<script setup>
import { computed } from 'vue'
import { Check } from 'lucide-vue-next'
import { TASK_STEPS, stepIndex } from '../lib/booking.js'

const props = defineProps({ status: { type: String, required: true } })
const current = computed(() => stepIndex(props.status))
const finished = computed(() => ['released', 'refunded', 'split'].includes(props.status))
const steps = computed(() => {
  const s = TASK_STEPS.map((x) => ({ ...x }))
  if (props.status === 'refunded') s[4].label = 'Refunded by admin'
  if (props.status === 'split') s[4].label = 'Settled 50/50 by admin'
  return s
})
</script>

<template>
  <ol class="steps" aria-label="Booking progress">
    <li v-for="(s, i) in steps" :key="s.key" :class="{ done: i < current || (finished && i === current), now: i === current && !finished, hold: status === 'disputed' && i === current }">
      <span class="mark"><Check v-if="i < current || (finished && i === current)" :size="14" stroke-width="3" /><span v-else>{{ i + 1 }}</span></span>
      <span class="lbl">{{ status === 'disputed' && i === current ? 'Disputed, payment frozen' : s.label }}</span>
    </li>
  </ol>
</template>

<style scoped>
.steps { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; counter-reset: s; }
li { position: relative; display: grid; gap: 8px; justify-items: start; font-size: 13px; color: var(--muted); padding-top: 2px; }
li::before { content: ''; position: absolute; left: 28px; right: 4px; top: 13px; height: 2px; background: var(--line); }
li:last-child::before { display: none; }
li.done::before { background: var(--moss); }
.mark { position: relative; z-index: 1; width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; font-weight: 700; font-size: 12px; background: var(--surface); border: 2px solid var(--line-2); color: var(--muted); }
li.done .mark { background: var(--moss); border-color: var(--moss); color: #fff; }
li.now .mark { border-color: var(--moss); color: var(--moss); box-shadow: 0 0 0 4px var(--moss-soft); }
li.hold .mark { border-color: var(--brick); color: var(--brick); box-shadow: 0 0 0 4px var(--brick-soft); }
li.now .lbl, li.done .lbl { color: var(--ink); font-weight: 600; }
li.hold .lbl { color: var(--brick); }
@media (max-width: 640px) {
  .steps { grid-template-columns: 1fr; gap: 0; }
  li { grid-template-columns: 26px 1fr; align-items: center; gap: 12px; padding: 6px 0; }
  li::before { left: 12px; right: auto; top: 30px; width: 2px; height: calc(100% - 22px); }
}
</style>
