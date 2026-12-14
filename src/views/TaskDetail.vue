<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ChevronLeft, MapPin, Clock, BadgeCheck, ShieldCheck, MessageCircle, Repeat, Lock, Zap } from 'lucide-vue-next'
import { useMarket } from '../stores/market.js'
import { CATEGORIES } from '../data/seed.js'
import { money, ago, hoursLabel } from '../lib/format.js'
import { quoteTotal } from '../lib/booking.js'
import CatIcon from '../components/CatIcon.vue'
import PriceTag from '../components/PriceTag.vue'
import Avatar from '../components/Avatar.vue'
import Stars from '../components/Stars.vue'
import Sheet from '../components/Sheet.vue'
import ChatThread from '../components/ChatThread.vue'
import TownMap from '../components/TownMap.vue'

const props = defineProps({ id: { type: String, required: true } })
const m = useMarket()
const router = useRouter()
const task = computed(() => m.task(props.id))
const cat = computed(() => CATEGORIES.find((c) => c.id === task.value.category))
const owner = computed(() => m.user(task.value.customerId))
const isOwner = computed(() => m.role === 'customer' && task.value.customerId === m.meCustomer)
const sort = ref('price')
const offers = computed(() => m.offersFor(props.id)
  .filter((o) => o.status !== 'declined')
  .map((o) => ({ ...o, pro: m.user(o.providerId), total: quoteTotal(o.kind === 'hourly' ? { kind: 'hourly', rate: o.price, hours: o.hours, materials: o.materials } : { kind: 'fixed', price: o.price, materials: o.materials }) }))
  .sort((a, b) => (sort.value === 'price' ? a.total - b.total : b.pro.rating - a.pro.rating)))
const myOffer = computed(() => m.offersFor(props.id).find((o) => o.providerId === m.meProvider))

const chatWith = ref(null)
const accepting = ref(null)
const fetching = ref(false)

function accept(o) {
  const bookingId = m.acceptOffer(o.id)
  m.payEscrow(bookingId)
  accepting.value = null
  router.push(`/booking/${bookingId}`)
}

// Demo shortcut: matching pros send offers to a freshly posted task.
function sampleOffers() {
  fetching.value = true
  const pros = m.users.filter((u) => u.kind === 'provider' && u.verified && u.skills.includes(task.value.category)).slice(0, 2)
  const mid = (task.value.budgetMin + task.value.budgetMax) / 2
  const notes = ['I have done this kind of job many times. I bring my own tools.', 'Can come at the time you picked. Price includes clean-up.']
  pros.forEach((p, i) => setTimeout(() => {
    m.offers.push({ id: m.newId('o-'), taskId: task.value.id, providerId: p.id, kind: i === 0 ? 'fixed' : 'hourly', price: i === 0 ? Math.round(mid / 5) * 5 : p.rate, hours: i === 0 ? 2 : Math.max(1, Math.round(mid / p.rate * 2) / 2), materials: 0, message: notes[i], createdAt: new Date().toISOString(), status: 'pending' })
    if (i === pros.length - 1) { fetching.value = false; m.notify(`${pros.length} new offers on your task.`) }
  }, 700 + i * 700))
  if (!pros.length) fetching.value = false
}

const of = reactive({ kind: 'fixed', price: 0, hours: 2, materials: 0, message: '' })
function primeOffer() {
  const me = m.user(m.meProvider)
  of.kind = 'fixed'
  of.price = Math.round((task.value.budgetMin + task.value.budgetMax) / 2 / 5) * 5
  of.hours = 2
  of.message = `Hi ${owner.value.name.split(' ')[0]}, I can do this ${task.value.when.toLowerCase()}. I bring my own tools and clean up after.`
  if (of.kind === 'hourly') of.price = me.rate
}
primeOffer()
function sendOffer() {
  if (!of.price || !of.message.trim()) return
  m.sendOffer(props.id, of)
}
</script>

<template>
  <div v-if="task" class="page detail">
    <RouterLink :to="m.role === 'provider' ? '/pro' : '/'" class="back"><ChevronLeft :size="18" /> {{ m.role === 'provider' ? 'Job board' : 'Explore' }}</RouterLink>

    <div class="layout">
      <article class="main-col">
        <header class="head">
          <span class="ico"><CatIcon :name="cat.icon" :size="22" /></span>
          <div class="grow">
            <p class="small muted">{{ cat.name }}<template v-if="task.recurring">, repeats weekly</template></p>
            <h1>{{ task.title }}</h1>
            <p class="meta">
              <span><MapPin :size="15" /> {{ m.district(task.district).name }}</span>
              <span><Clock :size="15" /> {{ task.when }}</span>
              <span v-if="task.recurring"><Repeat :size="15" /> Recurring</span>
              <span>Posted {{ ago(task.createdAt) }} by {{ isOwner ? 'you' : owner.name.split(' ')[0] }}</span>
            </p>
          </div>
        </header>

        <section class="panel">
          <div class="spread budget">
            <div><p class="small muted">Budget</p><PriceTag :amount="`${money(task.budgetMin, m.currency)}–${money(task.budgetMax, m.currency).replace(/[^\d.,]/g, '')}`" size="lg" /></div>
            <span class="pill" :class="task.status === 'open' ? '' : 'ink'">{{ task.status === 'open' ? 'Open for offers' : 'Booked' }}</span>
          </div>
          <p class="details">{{ task.details }}</p>
          <p v-if="task.status === 'booked' && (isOwner || myOffer?.status === 'accepted')" class="notice">
            <Lock :size="16" /> <span>Booked. <RouterLink :to="`/booking/${task.bookingId}`">Open booking {{ task.bookingId }}</RouterLink> to follow the work and the payment.</span>
          </p>
        </section>

        <!-- Customer who posted the task -->
        <section v-if="isOwner && task.status === 'open'" class="offers">
          <div class="spread">
            <h2>Offers <span class="count">{{ offers.length }}</span></h2>
            <div v-if="offers.length > 1" class="sort small" role="group" aria-label="Sort offers">
              <button :class="{ on: sort === 'price' }" @click="sort = 'price'">Lowest price</button>
              <button :class="{ on: sort === 'rating' }" @click="sort = 'rating'">Best rated</button>
            </div>
          </div>

          <div v-if="!offers.length" class="panel waiting">
            <p><b>Waiting for offers.</b> Pros in {{ m.district(task.district).name }} who do {{ cat.name.toLowerCase() }} have been told about your task.</p>
            <button class="btn small" :disabled="fetching" data-test="sample-offers" @click="sampleOffers"><Zap :size="15" /> {{ fetching ? 'Pros are replying' : 'Demo: get sample offers now' }}</button>
          </div>

          <ul class="list offer-list">
            <li v-for="o in offers" :key="o.id" class="offer" :data-test="`offer-${o.providerId}`">
              <div class="who">
                <Avatar :user="o.pro" :size="46" />
                <div class="grow">
                  <b>{{ o.pro.business }}</b>
                  <p class="small muted">{{ o.pro.name }}<template v-if="o.pro.responseMins">, replies in about {{ o.pro.responseMins }} min</template></p>
                  <div class="row wrap small badges">
                    <Stars :rating="o.pro.rating" :count="o.pro.reviews" />
                    <span v-if="o.pro.verified" class="pill outline"><BadgeCheck :size="13" /> ID checked</span>
                    <span v-if="o.pro.insured" class="pill outline"><ShieldCheck :size="13" /> Insured</span>
                  </div>
                </div>
                <div class="price">
                  <PriceTag :amount="money(o.price, m.currency)" :suffix="o.kind === 'hourly' ? '/h' : ' fixed'" />
                  <p class="small muted">{{ o.kind === 'hourly' ? `About ${hoursLabel(o.hours)}, est. ${money(o.total, m.currency)}` : `About ${hoursLabel(o.hours)}` }}<template v-if="o.materials">, incl. {{ money(o.materials, m.currency) }} materials</template></p>
                </div>
              </div>
              <p class="msg">“{{ o.message }}”</p>
              <div class="row actions">
                <button class="btn small" @click="chatWith = o"><MessageCircle :size="15" /> Message</button>
                <button class="btn small primary" :data-test="`accept-${o.providerId}`" @click="accepting = o">Accept offer</button>
              </div>
            </li>
          </ul>
        </section>

        <!-- Pro view -->
        <section v-if="m.role === 'provider'" class="pro">
          <div v-if="myOffer" class="panel">
            <div class="spread"><h2>Your offer</h2><span class="pill" :class="{ amber: myOffer.status === 'pending', ink: myOffer.status === 'declined' }">{{ { pending: 'Waiting for the customer', accepted: 'Accepted', declined: 'Not chosen' }[myOffer.status] }}</span></div>
            <p class="row" style="margin-top: 10px"><PriceTag :amount="money(myOffer.price, m.currency)" :suffix="myOffer.kind === 'hourly' ? '/h' : ' fixed'" /> <span class="muted small">About {{ hoursLabel(myOffer.hours) }}</span></p>
            <p class="msg">“{{ myOffer.message }}”</p>
          </div>
          <form v-else-if="task.status === 'open'" class="panel offer-form" @submit.prevent="sendOffer">
            <h2>Send an offer</h2>
            <p class="small muted">{{ m.offersFor(task.id).length }} other {{ m.offersFor(task.id).length === 1 ? 'pro has' : 'pros have' }} offered so far. Customers see your rating, badges and message next to your price.</p>
            <div class="kind" role="radiogroup" aria-label="Price type">
              <button type="button" role="radio" :aria-checked="of.kind === 'fixed'" :class="{ on: of.kind === 'fixed' }" @click="of.kind = 'fixed'">Fixed price</button>
              <button type="button" role="radio" :aria-checked="of.kind === 'hourly'" :class="{ on: of.kind === 'hourly' }" @click="of.kind = 'hourly'; of.price = m.user(m.meProvider).rate">Hourly, with timer</button>
            </div>
            <div class="grid3">
              <label class="field"><span>{{ of.kind === 'hourly' ? 'Rate per hour' : 'Price' }}</span><input v-model.number="of.price" type="number" min="5" class="input" data-test="offer-price" /></label>
              <label class="field"><span>Estimated hours</span><input v-model.number="of.hours" type="number" min="0.5" step="0.5" class="input" /></label>
              <label class="field"><span>Materials</span><input v-model.number="of.materials" type="number" min="0" class="input" /></label>
            </div>
            <label class="field"><span>Message</span><textarea v-model="of.message" class="input"></textarea></label>
            <p class="small muted">Customer pays {{ money(quoteTotal(of.kind === 'hourly' ? { kind: 'hourly', rate: of.price || 0, hours: of.hours || 0, materials: of.materials || 0 } : { kind: 'fixed', price: of.price || 0, materials: of.materials || 0 }), m.currency) }} into escrow. You receive it minus the {{ m.settings.commission }}% platform fee after they approve.</p>
            <button class="btn primary" type="submit" data-test="send-offer">Send offer</button>
          </form>
          <div class="panel chat-panel">
            <h3>Questions for {{ owner.name.split(' ')[0] }}</h3>
            <ChatThread :thread-id="`${task.id}:${m.meProvider}`" :with-name="owner.name.split(' ')[0]" />
          </div>
        </section>

        <section v-if="m.role === 'customer' && !isOwner" class="panel">
          <p class="muted">Only {{ owner.name.split(' ')[0] }} can see and accept the {{ offers.length }} offers on this task.</p>
        </section>
      </article>

      <aside class="aside">
        <div class="minimap"><TownMap :items="[{ id: task.id, kind: 'task', x: task.pin.x, y: task.pin.y, title: task.title, label: money(task.budgetMax, m.currency) }]" :selected="task.id" /></div>
        <p class="small muted">Approximate area. The exact address is shared only after booking.</p>
        <section class="panel tight how">
          <h3>How paying works</h3>
          <ol class="small">
            <li><b>Accept an offer</b> and pay into escrow. Taskyard holds the money.</li>
            <li><b>The pro does the job.</b> Hourly work runs on a timer you can see.</li>
            <li><b>Approve the invoice</b> and the pro is paid. A problem freezes the payment until it is sorted.</li>
          </ol>
        </section>
      </aside>
    </div>

    <Sheet v-if="chatWith" :title="`Message ${chatWith.pro.business}`" @close="chatWith = null">
      <ChatThread :thread-id="`${task.id}:${chatWith.providerId}`" :with-name="chatWith.pro.name.split(' ')[0]" />
    </Sheet>

    <Sheet v-if="accepting" :title="`Book ${accepting.pro.business}`" @close="accepting = null">
      <dl class="kv">
        <template v-if="accepting.kind === 'hourly'">
          <dt>{{ money(accepting.price, m.currency) }} per hour, about {{ hoursLabel(accepting.hours) }}</dt><dd>{{ money(accepting.price * accepting.hours, m.currency) }}</dd>
        </template>
        <template v-else><dt>Fixed price</dt><dd>{{ money(accepting.price, m.currency) }}</dd></template>
        <template v-if="accepting.materials"><dt>Materials</dt><dd>{{ money(accepting.materials, m.currency) }}</dd></template>
        <dt class="total">Paid into escrow now</dt><dd class="total">{{ money(accepting.total, m.currency) }}</dd>
      </dl>
      <p class="notice" style="margin-top: 14px"><Lock :size="16" /> <span>Taskyard holds the money. {{ accepting.pro.name.split(' ')[0] }} is paid only after you approve the finished job.<template v-if="accepting.kind === 'hourly'"> The final bill can go at most {{ m.settings.priceCapPercent }}% over this estimate unless you agree.</template></span></p>
      <p class="small muted" style="margin: 12px 0">Payment method: demo card. No real money moves in this demo.</p>
      <button class="btn primary block" data-test="confirm-pay" @click="accept(accepting)">Accept and pay {{ money(accepting.total, m.currency) }}</button>
    </Sheet>
  </div>
</template>

<style scoped>
.layout { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 24px; max-width: 1180px; align-items: start; }
.aside { position: sticky; top: 16px; display: grid; gap: 10px; }
.minimap { height: 220px; }
.how ol { margin: 10px 0 0; padding-left: 18px; display: grid; gap: 8px; }
@media (max-width: 1000px) { .layout { grid-template-columns: 1fr; } .aside { position: static; } }
.head { display: flex; gap: 16px; align-items: flex-start; margin-bottom: 18px; }
.ico { flex: none; width: 52px; height: 52px; border-radius: 14px; display: grid; place-items: center; background: #fbf1cf; color: #7a5a07; }
.meta { display: flex; flex-wrap: wrap; gap: 6px 16px; color: var(--muted); font-size: 14px; margin-top: 8px; }
.meta span { display: inline-flex; align-items: center; gap: 5px; }
.budget { align-items: flex-end; }
.budget p { margin-bottom: 6px; }
.details { margin: 16px 0 4px; font-size: 16px; max-width: 64ch; }
.panel + .notice, .panel .notice { margin-top: 14px; }
.offers { margin-top: 26px; }
.count { font-family: var(--body); font-size: 14px; background: #e8ece8; border-radius: 10px; padding: 1px 8px; vertical-align: middle; }
.sort { display: flex; gap: 4px; background: #e8ece8; padding: 3px; border-radius: 9px; }
.sort button { border: 0; background: none; padding: 5px 10px; border-radius: 7px; font-weight: 600; cursor: pointer; }
.sort button.on { background: var(--surface); box-shadow: 0 1px 2px rgba(0, 0, 0, .1); }
.waiting { margin-top: 12px; display: grid; gap: 12px; justify-items: start; }
.offer-list { margin-top: 10px; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius-lg); padding: 0 18px; }
.offer { padding: 18px 0; display: grid; gap: 12px; }
.who { display: flex; gap: 14px; align-items: flex-start; }
.who b { font-size: 16px; }
.badges { margin-top: 6px; }
.price { text-align: right; display: grid; justify-items: end; gap: 4px; }
.msg { font-size: 15px; color: var(--ink-2); padding-left: 14px; border-left: 3px solid var(--line); }
.actions { justify-content: flex-end; }
.pro { margin-top: 22px; display: grid; gap: 16px; }
.offer-form { display: grid; gap: 14px; }
.kind { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; background: #eef1ee; padding: 4px; border-radius: 12px; }
.kind button { border: 0; background: none; padding: 10px; border-radius: 9px; font-weight: 700; cursor: pointer; }
.kind button.on { background: var(--surface); box-shadow: 0 1px 2px rgba(0, 0, 0, .12); color: var(--moss-ink); }
.grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.chat-panel h3 { margin-bottom: 10px; }
@media (max-width: 640px) {
  .who { flex-wrap: wrap; }
  .price { text-align: left; justify-items: start; width: 100%; }
  .grid3 { grid-template-columns: 1fr 1fr; }
}
</style>
