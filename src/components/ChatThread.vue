<script setup>
import { computed, ref, nextTick, watch } from 'vue'
import { Send, ShieldAlert } from 'lucide-vue-next'
import { useMarket, looksOffPlatform } from '../stores/market.js'
import { clock } from '../lib/format.js'
import Avatar from './Avatar.vue'

const props = defineProps({ threadId: { type: String, required: true }, withName: { type: String, default: '' } })
const m = useMarket()
const draft = ref('')
const list = ref(null)
const msgs = computed(() => m.thread(props.threadId))
const warn = computed(() => draft.value.length > 3 && looksOffPlatform(draft.value))

function send() {
  if (!draft.value.trim()) return
  m.sendMessage(props.threadId, draft.value)
  draft.value = ''
}
watch(() => msgs.value.length, async () => { await nextTick(); list.value?.scrollTo({ top: list.value.scrollHeight, behavior: 'smooth' }) })
</script>

<template>
  <div class="chat">
    <div ref="list" class="msgs" aria-live="polite">
      <p v-if="!msgs.length" class="muted small empty">No messages yet. Ask {{ withName || 'them' }} anything before you book.</p>
      <div v-for="msg in msgs" :key="msg.id" class="msg" :class="{ me: msg.from === m.me.id }">
        <Avatar :user="m.user(msg.from)" :size="28" />
        <div>
          <p class="bubble" :class="{ flagged: msg.flagged }">{{ msg.text }}</p>
          <p class="meta">{{ clock(msg.at) }}<span v-if="msg.flagged" class="flag"> Hidden details sent to review</span></p>
        </div>
      </div>
    </div>
    <p v-if="warn" class="notice amber small" role="status"><ShieldAlert :size="16" /> Keep payments and contact details in Taskyard. Escrow and insurance only cover jobs booked here.</p>
    <form class="composer" @submit.prevent="send">
      <label class="sr-only" for="chat-input">Message</label>
      <input id="chat-input" v-model="draft" class="input" placeholder="Write a message" autocomplete="off" />
      <button class="btn primary" type="submit" aria-label="Send message"><Send :size="16" /></button>
    </form>
  </div>
</template>

<style scoped>
.chat { display: grid; gap: 10px; }
.msgs { max-height: 300px; overflow: auto; display: grid; gap: 12px; padding: 4px 2px; }
.empty { padding: 10px 0; }
.msg { display: flex; gap: 8px; align-items: flex-end; max-width: 88%; }
.msg.me { margin-left: auto; flex-direction: row-reverse; }
.bubble { padding: 9px 13px; border-radius: 16px 16px 16px 4px; background: #eef1ee; font-size: 14.5px; }
.me .bubble { background: var(--moss); color: #fff; border-radius: 16px 16px 4px 16px; }
.bubble.flagged { background: var(--amber-soft); color: #6d4704; }
.meta { font-size: 12px; color: var(--muted); margin-top: 3px; }
.me .meta { text-align: right; }
.flag { color: var(--amber); font-weight: 600; }
.composer { display: flex; gap: 8px; }
.composer .btn { padding: 0 14px; }
</style>
