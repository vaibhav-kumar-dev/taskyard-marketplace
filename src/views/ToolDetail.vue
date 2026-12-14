<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ChevronLeft, MapPin, Users, ShieldCheck, Lock, Info } from 'lucide-vue-next'
import { useMarket } from '../stores/market.js'
import { TOOL_CATEGORIES, dayKey } from '../data/seed.js'
import { money } from '../lib/format.js'
import PriceTag from '../components/PriceTag.vue'
import Avatar from '../components/Avatar.vue'
import Stars from '../components/Stars.vue'
import CatIcon from '../components/CatIcon.vue'

const props = defineProps({ id: { type: String, required: true } })
const m = useMarket()
const router = useRouter()
const tool = computed(() => m.tool(props.id))
const owner = computed(() => m.user(tool.value.ownerId))
const cat = computed(() => TOOL_CATEGORIES.find((c) => c.id === tool.value.category))

const days = computed(() => Array.from({ length: 14 }, (_, i) => {
  const d = new Date(Date.now() + (i + 1) * 86_400_000)
  const key = dayKey(d.getTime())
  return { key, dow: d.toLocaleDateString('en-GB', { weekday: 'short' }), num: d.getDate(), blocked: tool.value.blocked.includes(key) }
}))
const start = ref(null)
const end = ref(null)
const range = computed(() => {
  if (!start.value) return []
  const a = days.value.findIndex((d) => d.key === start.value)
  const b = end.value ? days.value.findIndex((d) => d.key === end.value) : a
  return days.value.slice(Math.min(a, b), Math.max(a, b) + 1)
})
const clash = computed(() => range.value.some((d) => d.blocked))
const count = computed(() => range.value.length)
function pick(d) {
  if (d.blocked) return
  if (!start.value || end.value) { start.value = d.key; end.value = null; return }
  end.value = d.key
}
function rent() {
  if (!count.value || clash.value) return
  const id = m.requestRental(tool.value.id, range.value[0].key, count.value)
  router.push(`/booking/${id}`)
}
</script>

<template>
  <div v-if="tool" class="page tool">
    <RouterLink to="/" class="back"><ChevronLeft :size="18" /> Explore</RouterLink>
    <div class="cols">
      <div>
        <header class="head">
          <span class="ico"><CatIcon :name="cat.icon" :size="26" /></span>
          <div>
            <p class="small muted">{{ cat.name }}</p>
            <h1>{{ tool.name }}</h1>
            <p class="meta"><MapPin :size="15" /> {{ m.district(tool.district).name }}<Stars :rating="tool.rating" :count="tool.rentals" /></p>
          </div>
        </header>
        <section class="panel owner">
          <Avatar :user="owner" :size="44" />
          <div class="grow">
            <b>{{ owner.business || owner.name }}</b>
            <p class="small muted">{{ tool.peer ? 'A neighbour renting out their own tool' : 'Local business, tools serviced after every rental' }}</p>
          </div>
          <span class="pill outline"><component :is="tool.peer ? Users : ShieldCheck" :size="13" /> {{ tool.peer ? 'Neighbour' : 'Business' }}</span>
        </section>
        <section class="panel">
          <h3>Included</h3>
          <p style="margin-top: 6px">{{ tool.includes }}</p>
        </section>
        <section class="panel">
          <div class="spread"><h3>Pick your days</h3><span class="small muted">{{ start && !end ? 'Now pick the last day' : 'Tap the first day' }}</span></div>
          <div class="cal" role="group" aria-label="Next 14 days">
            <button v-for="d in days" :key="d.key" :disabled="d.blocked" :class="{ in: range.some((r) => r.key === d.key) }" :aria-pressed="range.some((r) => r.key === d.key)" :data-test="`day-${d.key}`" @click="pick(d)">
              <span>{{ d.dow }}</span><b>{{ d.num }}</b>
            </button>
          </div>
          <p class="small muted legend"><span class="sw blocked"></span> Already booked <span class="sw sel"></span> Your dates</p>
          <p v-if="clash" class="notice brick small"><Info :size="16" /> Your range includes a booked day. Pick other dates.</p>
        </section>
      </div>
      <aside class="panel book">
        <PriceTag :amount="money(tool.price, m.currency)" suffix="/day" tone="moss" size="lg" />
        <dl class="kv">
          <dt>{{ count || 0 }} {{ count === 1 ? 'day' : 'days' }}</dt><dd>{{ money((count || 0) * tool.price, m.currency) }}</dd>
          <dt>Deposit, held not charged</dt><dd>{{ money(tool.deposit, m.currency) }}</dd>
          <dt class="total">Pay now</dt><dd class="total">{{ money((count || 0) * tool.price, m.currency) }}</dd>
        </dl>
        <button class="btn primary block" :disabled="!count || clash" data-test="request-rental" @click="rent">{{ count ? `Request ${count} ${count === 1 ? 'day' : 'days'}` : 'Pick dates first' }}</button>
        <p class="small muted"><Lock :size="13" class="inl" /> The deposit is released the day you bring the tool back in the same condition. Damage is covered up to {{ money(500, m.currency) }} on business listings.</p>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.cols { display: grid; grid-template-columns: 1fr 330px; gap: 20px; align-items: start; }
.cols > div { display: grid; gap: 16px; }
.head { display: flex; gap: 16px; align-items: flex-start; }
.ico { flex: none; width: 56px; height: 56px; border-radius: 14px; display: grid; place-items: center; background: var(--moss-soft); color: var(--moss); }
.meta { display: flex; align-items: center; gap: 6px 14px; color: var(--muted); margin-top: 8px; font-size: 14px; flex-wrap: wrap; }
.owner { display: flex; gap: 14px; align-items: center; }
.cal { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; margin-top: 12px; }
.cal button { display: grid; justify-items: center; gap: 1px; padding: 8px 0; border-radius: 10px; border: 1.5px solid var(--line-2); background: var(--surface); cursor: pointer; }
.cal button span { font-size: 11.5px; color: var(--muted); }
.cal button b { font-size: 17px; font-family: var(--display); }
.cal button:disabled { background: repeating-linear-gradient(135deg, #eef0ee 0 6px, #e2e6e2 6px 12px); color: #9aa3ab; cursor: not-allowed; border-color: transparent; }
.cal button.in { background: var(--moss); border-color: var(--moss); color: #fff; }
.cal button.in span { color: #d6ebe2; }
.legend { display: flex; align-items: center; gap: 8px; margin-top: 10px; }
.sw { width: 16px; height: 12px; border-radius: 3px; display: inline-block; }
.sw.blocked { background: repeating-linear-gradient(135deg, #eef0ee 0 4px, #d5dad5 4px 8px); }
.sw.sel { background: var(--moss); margin-left: 10px; }
.book { position: sticky; top: 16px; display: grid; gap: 16px; justify-items: start; }
.book .btn { width: 100%; }
.book .kv { width: 100%; }
.inl { display: inline; vertical-align: -2px; }
@media (max-width: 960px) { .cols { grid-template-columns: 1fr; } .book { position: static; } }
</style>
