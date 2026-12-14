<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { X } from 'lucide-vue-next'
const props = defineProps({ title: { type: String, required: true } })
const emit = defineEmits(['close'])
const box = ref(null)
function onKey(e) { if (e.key === 'Escape') emit('close') }
onMounted(() => { document.addEventListener('keydown', onKey); box.value?.querySelector('input, textarea, select, button')?.focus() })
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <Teleport to="body">
    <div class="scrim" @click.self="emit('close')">
      <section ref="box" class="sheet" role="dialog" aria-modal="true" :aria-label="title">
        <header class="spread">
          <h2>{{ title }}</h2>
          <button class="btn ghost small" aria-label="Close" @click="emit('close')"><X :size="18" /></button>
        </header>
        <slot />
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.scrim { position: fixed; inset: 0; z-index: 50; background: rgba(24, 32, 43, .42); display: grid; place-items: center; padding: 20px; animation: fade .15s ease; }
.sheet { width: min(520px, 100%); max-height: calc(100vh - 40px); overflow: auto; background: var(--surface); border-radius: 18px; padding: 20px 22px 24px; box-shadow: 0 30px 80px rgba(24, 32, 43, .3); }
header { margin-bottom: 14px; }
@media (max-width: 640px) {
  .scrim { place-items: end stretch; padding: 0; }
  .sheet { width: 100%; border-radius: 18px 18px 0 0; max-height: 88vh; animation: rise .2s ease; }
}
@keyframes fade { from { opacity: 0; } }
@keyframes rise { from { transform: translateY(30px); } }
</style>
