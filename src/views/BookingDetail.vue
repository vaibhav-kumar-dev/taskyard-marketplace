<script setup>
import { computed, reactive, ref } from 'vue'
import { ChevronLeft, Play, Pause, Lock, Plus, Receipt, AlertTriangle, CircleCheck, Camera, PackageCheck, Star, Info } from 'lucide-vue-next'
import { useMarket } from '../stores/market.js'
import { money, clock, dayLabel, duration, hoursLabel, useNow } from '../lib/format.js'
import { STATUS, quoteTotal, trackedMs, isTimerRunning, draftInvoice, payout, priceCap, materialsTotal, round2 } from '../lib/booking.js'
import StatusTimeline from '../components/StatusTimeline.vue'
import PriceTag from '../components/PriceTag.vue'
import Avatar from '../components/Avatar.vue'
import Stars from '../components/Stars.vue'
import ChatThread from '../components/ChatThread.vue'
import Sheet from '../components/Sheet.vue'

const props = defineProps({ id: { type: String, required: true } })
const m = useMarket()
const now = useNow()

const b = computed(() => m.booking(props.id))
const isPro = computed(() => m.role === 'provider')
const isCustomer = computed(() => m.role === 'customer')
const task = computed(() => (b.value?.taskId ? m.task(b.value.taskId) : null))
const tool = computed(() => (b.value?.toolId ? m.tool(b.value.toolId) : null))
const pro = computed(() => m.user(b.value.providerId))
const customer = computed(() => m.user(b.value.customerId))
const other = computed(() => (isPro.value ? customer.value : pro.value))
const status = computed(() => STATUS[b.value.status] || { label: b.value.status, tone: 'ink' })

const running = computed(() => isTimerRunning(b.value))
const tracked = computed(() => trackedMs(b.value, now.value))
const draft = computed(() => draftInvoice(b.value, now.value))
const cap = computed(() => priceCap(b.value, m.settings.priceCapPercent))
const liveCost = computed(() => (b.value.quote.kind === 'hourly' ? round2(b.value.quote.rate * tracked.value / 3_600_000) : b.value.quote.price))
const invoiceOver = computed(() => (b.value.invoice ? round2(b.value.invoice.total - b.value.escrow) : 0))
const payoutPreview = computed(() => payout(b.value.invoice ? Math.min(b.value.invoice.total, b.value.escrow + (b.value.topUp || 0)) : quoteTotal(b.value.quote), m.settings.commission))

const mat = reactive({ label: '', amount: '' })
function addMat() {
  if (!mat.label.trim() || !(Number(mat.amount) > 0)) return
  m.addMaterial(b.value.id, mat.label, mat.amount)
  mat.label = ''; mat.amount = ''
}
const disputing = ref(false)
const disputeText = ref('')
function dispute() {
  if (disputeText.value.trim().length < 10) return
  m.openDispute(b.value.id, disputeText.value.trim())
  disputing.value = false
}
const rev = reactive({ stars: 5, text: '' })
function sendReview() { m.review(b.value.id, rev.stars, rev.text || 'Great job, would book again.') }
const eventText = (e) => (e.amount !== undefined ? e.label.replace('{amt}', money(e.amount, m.currency)) : e.label)
const rentalTotal = computed(() => (b.value.type === 'rental' ? b.value.days * b.value.price : 0))
</script>

<template>
  <div v-if="b" class="page booking">
    <RouterLink to="/bookings" class="back"><ChevronLeft :size="18" /> {{ isPro ? 'My jobs' : 'My bookings' }}</RouterLink>

    <header class="head spread">
      <div class="grow">
        <p class="small muted">{{ b.type === 'rental' ? 'Tool rental' : 'Task booking' }} {{ b.id }}</p>
        <h1>{{ task ? task.title : tool.name }}</h1>
        <div class="row who">
          <Avatar :user="other" :size="32" />
          <b>{{ other.business || other.name }}</b>
          <Stars v-if="!isPro && other.rating" :rating="other.rating" />
        </div>
      </div>
      <span class="pill big" :class="status.tone" data-test="booking-status">{{ isCustomer && b.status === 'awaiting_approval' ? 'Waiting for your approval' : isPro && b.status === 'awaiting_approval' ? 'Waiting for customer approval' : status.label }}</span>
    </header>

    <!-- TASK BOOKINGS -->
    <template v-if="b.type === 'task'">
      <section class="panel timeline"><StatusTimeline :status="b.status" /></section>

      <div class="cols">
        <div class="main-col stack" style="--gap: 16px">
          <!-- Live work -->
          <section v-if="['funded', 'in_progress'].includes(b.status)" class="panel work">
            <div class="spread">
              <h2>{{ isPro ? 'Job timer' : running ? `${pro.name.split(' ')[0]} is working now` : 'Work log' }}</h2>
              <span v-if="running" class="live"><span class="dotlive"></span> Live</span>
            </div>
            <div class="clock" :class="{ on: running }" aria-live="off">
              <span class="t" data-test="timer">{{ duration(tracked) }}</span>
              <span class="c">{{ b.quote.kind === 'hourly' ? `${money(liveCost, m.currency, { cents: true })} so far at ${money(b.quote.rate, m.currency)}/h` : `Fixed price ${money(b.quote.price, m.currency)}, time shown for transparency` }}</span>
            </div>
            <div v-if="isPro" class="row wrap">
              <button v-if="!running" class="btn primary" data-test="start-timer" @click="m.startTimer(b.id)"><Play :size="16" /> {{ b.timeEntries.length ? 'Resume timer' : 'Start job and timer' }}</button>
              <button v-else class="btn" data-test="pause-timer" @click="m.stopTimer(b.id)"><Pause :size="16" /> Pause timer</button>
              <button class="btn" :disabled="!b.timeEntries.length" data-test="mark-done" @click="m.markDone(b.id)"><CircleCheck :size="16" /> Mark done and send invoice</button>
            </div>
            <p v-else class="small muted">You see the same timer and parts list as {{ pro.name.split(' ')[0] }}. Hours are billed in 15-minute steps and can go at most {{ m.settings.priceCapPercent }}% over the estimate ({{ money(cap, m.currency, { cents: true }) }}) without your OK.</p>

            <div class="entries">
              <h3>Time entries</h3>
              <ul class="list small">
                <li v-for="(e, i) in b.timeEntries" :key="i" class="spread"><span>{{ dayLabel(e.start) }}, {{ clock(e.start) }} to {{ e.end ? clock(e.end) : 'now' }}</span><b>{{ duration((e.end ? new Date(e.end).getTime() : now) - new Date(e.start).getTime()) }}</b></li>
                <li v-if="!b.timeEntries.length" class="muted">Timer not started yet.</li>
              </ul>
            </div>
            <div class="entries">
              <h3>Materials and parts</h3>
              <ul class="list small">
                <li v-for="(x, i) in b.materials" :key="i" class="spread"><span>{{ x.label }}</span><b>{{ money(x.amount, m.currency, { cents: true }) }}</b></li>
                <li v-if="!b.materials.length" class="muted">None added.</li>
              </ul>
              <form v-if="isPro" class="addmat" @submit.prevent="addMat">
                <input v-model="mat.label" class="input" placeholder="Part, for example sealing washer" aria-label="Material" data-test="mat-label" />
                <input v-model="mat.amount" class="input amt" type="number" min="0" step="0.5" placeholder="Cost" aria-label="Cost" data-test="mat-amount" />
                <button class="btn" type="submit" aria-label="Add material"><Plus :size="16" /></button>
              </form>
            </div>
          </section>

          <!-- Invoice -->
          <section v-if="b.invoice" class="panel invoice" data-test="invoice">
            <div class="spread"><h2><Receipt :size="20" class="inl" /> Invoice</h2><span class="small muted">Sent {{ dayLabel(b.invoice.issuedAt) }}, {{ clock(b.invoice.issuedAt) }}</span></div>
            <dl class="kv">
              <template v-if="b.quote.kind === 'hourly'"><dt>Labour, {{ hoursLabel(b.invoice.hours) }} at {{ money(b.quote.rate, m.currency) }}/h</dt><dd>{{ money(b.invoice.labour, m.currency, { cents: true }) }}</dd></template>
              <template v-else><dt>Fixed price</dt><dd>{{ money(b.invoice.labour, m.currency, { cents: true }) }}</dd></template>
              <dt>Materials</dt><dd>{{ money(b.invoice.materials, m.currency, { cents: true }) }}</dd>
              <dt class="total">Total</dt><dd class="total">{{ money(b.invoice.total, m.currency, { cents: true }) }}</dd>
              <dt>Quote</dt><dd class="muted">{{ money(quoteTotal(b.quote), m.currency, { cents: true }) }}</dd>
              <dt>Held in escrow</dt><dd class="muted">{{ money(b.escrow, m.currency, { cents: true }) }}</dd>
            </dl>
            <p v-if="invoiceOver > 0 && b.status === 'awaiting_approval'" class="notice amber"><Info :size="16" /> <span>{{ money(invoiceOver, m.currency, { cents: true }) }} over the amount in escrow. {{ b.invoice.total <= cap ? `Inside the ${m.settings.priceCapPercent}% price cap you agreed to.` : 'Above the price cap, so it needs your OK.' }}</span></p>
            <p v-if="invoiceOver < 0 && b.status === 'awaiting_approval'" class="notice"><Info :size="16" /> <span>{{ money(-invoiceOver, m.currency, { cents: true }) }} under the escrow amount. The difference goes back to {{ isPro ? 'the customer' : 'your card' }} when the job is approved.</span></p>

            <div v-if="isCustomer && b.status === 'awaiting_approval'" class="row wrap approve">
              <button v-if="invoiceOver > 0 && !b.topUp" class="btn primary" data-test="approve-extra" @click="m.approveTopUp(b.id, invoiceOver)">Approve the extra {{ money(invoiceOver, m.currency, { cents: true }) }}</button>
              <button v-else class="btn primary" data-test="approve" @click="m.approve(b.id)"><CircleCheck :size="16" /> Approve and release payment</button>
              <button class="btn ghost" data-test="open-dispute" @click="disputing = true"><AlertTriangle :size="16" /> Something is wrong</button>
            </div>
            <p v-if="isPro && b.status === 'awaiting_approval'" class="small muted">The customer has {{ m.settings.autoReleaseHours }} hours to approve or raise a problem. After that the payment is released to you automatically.</p>
          </section>

          <!-- Paid out -->
          <section v-if="b.payout" class="panel paid">
            <h2>{{ b.status === 'refunded' ? 'Refunded' : 'Payment settled' }}</h2>
            <dl class="kv">
              <template v-if="isPro || m.role === 'admin'">
                <dt>Job total</dt><dd>{{ money(b.payout.total, m.currency, { cents: true }) }}</dd>
                <dt>Platform fee ({{ m.settings.commission }}%)</dt><dd>-{{ money(b.payout.fee, m.currency, { cents: true }) }}</dd>
                <dt class="total">Paid to {{ isPro ? 'you' : pro.name.split(' ')[0] }}</dt><dd class="total">{{ money(b.payout.net, m.currency, { cents: true }) }}</dd>
              </template>
              <template v-else>
                <dt>Paid to {{ pro.name.split(' ')[0] }}</dt><dd>{{ money(b.payout.total, m.currency, { cents: true }) }}</dd>
                <dt class="total">Back to your card</dt><dd class="total">{{ money(b.payout.refund, m.currency, { cents: true }) }}</dd>
              </template>
            </dl>
          </section>

          <section v-if="b.status === 'disputed'" class="panel">
            <p class="notice brick"><AlertTriangle :size="16" /> <span><b>Payment frozen.</b> “{{ b.dispute.reason }}” Our team looks at the timer log, photos and messages, then refunds, releases or splits the payment.</span></p>
          </section>

          <!-- Review -->
          <section v-if="isCustomer && b.status === 'released'" class="panel">
            <template v-if="!b.review">
              <h2>How did it go?</h2>
              <div class="stars-pick" role="radiogroup" aria-label="Rating">
                <button v-for="n in 5" :key="n" role="radio" :aria-checked="rev.stars === n" :aria-label="`${n} stars`" :class="{ on: n <= rev.stars }" @click="rev.stars = n"><Star :size="26" :fill="n <= rev.stars ? 'currentColor' : 'none'" /></button>
              </div>
              <textarea v-model="rev.text" class="input" placeholder="What should other neighbours know?"></textarea>
              <button class="btn primary" style="margin-top: 10px" data-test="send-review" @click="sendReview">Post review</button>
            </template>
            <template v-else>
              <h2>Your review</h2>
              <p class="row" style="margin-top: 8px"><Stars :rating="b.review.stars" /></p>
              <p class="msg">“{{ b.review.text }}”</p>
            </template>
          </section>
          <section v-if="!isCustomer && b.review" class="panel">
            <h2>Review from {{ customer.name.split(' ')[0] }}</h2>
            <p class="row" style="margin-top: 8px"><Stars :rating="b.review.stars" /></p>
            <p class="msg">“{{ b.review.text }}”</p>
          </section>

          <section class="panel">
            <h3 style="margin-bottom: 10px">Messages with {{ other.name.split(' ')[0] }}</h3>
            <ChatThread :thread-id="b.id" :with-name="other.name.split(' ')[0]" />
          </section>
        </div>

        <aside class="side-col stack" style="--gap: 16px">
          <section class="panel escrow">
            <p class="row small"><Lock :size="16" /> <b>Escrow</b></p>
            <PriceTag :amount="money(b.escrow + (b.topUp || 0), m.currency, { cents: !Number.isInteger(b.escrow + (b.topUp || 0)) })" size="lg" tone="ink" />
            <p class="small muted">{{ ['released', 'refunded', 'split'].includes(b.status) ? 'Settled.' : b.status === 'disputed' ? 'Frozen until the dispute is resolved.' : `Held by Taskyard. Released after approval, or automatically ${m.settings.autoReleaseHours} h after the invoice if nobody raises a problem.` }}</p>
            <dl v-if="isPro && !b.payout" class="kv small">
              <dt>You will receive</dt><dd>{{ money(payoutPreview.net, m.currency, { cents: true }) }}</dd>
              <dt>Platform fee</dt><dd>{{ m.settings.commission }}%</dd>
            </dl>
          </section>
          <section class="panel">
            <h3>Quote</h3>
            <dl class="kv small" style="margin-top: 8px">
              <template v-if="b.quote.kind === 'hourly'"><dt>Rate</dt><dd>{{ money(b.quote.rate, m.currency) }}/h</dd><dt>Estimate</dt><dd>{{ hoursLabel(b.quote.hours) }}</dd></template>
              <template v-else><dt>Fixed price</dt><dd>{{ money(b.quote.price, m.currency) }}</dd></template>
              <dt>Materials est.</dt><dd>{{ money(b.quote.materials || 0, m.currency) }}</dd>
              <dt>Price cap</dt><dd>{{ money(cap, m.currency, { cents: true }) }}</dd>
            </dl>
          </section>
          <section class="panel">
            <h3>Activity</h3>
            <ol class="events">
              <li v-for="(e, i) in [...b.events].reverse()" :key="i"><span class="small muted">{{ dayLabel(e.at) }}, {{ clock(e.at) }}</span><span>{{ eventText(e) }}</span></li>
            </ol>
          </section>
        </aside>
      </div>
    </template>

    <!-- RENTALS -->
    <template v-else>
      <div class="cols">
        <div class="main-col stack" style="--gap: 16px">
          <section class="panel">
            <dl class="kv">
              <dt>Dates</dt><dd>{{ dayLabel(b.from + 'T09:00:00') }} to {{ dayLabel(b.to + 'T09:00:00') }}</dd>
              <dt>{{ b.days }} {{ b.days === 1 ? 'day' : 'days' }} at {{ money(b.price, m.currency) }}</dt><dd>{{ money(rentalTotal, m.currency) }}</dd>
              <dt>Deposit, held and returned</dt><dd>{{ money(b.deposit, m.currency) }}</dd>
              <dt class="total">Pickup</dt><dd class="total">{{ m.district(tool.district).name }}, 9:00</dd>
            </dl>
          </section>
          <section class="panel">
            <h2>Handover checklist</h2>
            <ol class="checklist">
              <li :class="{ done: ['confirmed', 'picked_up', 'returned'].includes(b.status) }"><CircleCheck :size="20" /> <span><b>Owner confirms</b><br /><span class="small muted">{{ b.status === 'requested' ? 'Waiting for the owner, usually a few minutes.' : 'Confirmed, deposit held on your card.' }}</span></span></li>
              <li :class="{ done: b.checklist.pickup }"><Camera :size="20" /> <span><b>Pickup photos</b><br /><span class="small muted">Both sides photograph the tool so its condition is on record.</span></span></li>
              <li :class="{ done: b.checklist.returned }"><PackageCheck :size="20" /> <span><b>Return and deposit back</b><br /><span class="small muted">Owner checks the tool, the deposit is released the same day.</span></span></li>
            </ol>
            <div class="row wrap" style="margin-top: 14px">
              <button v-if="b.status === 'confirmed'" class="btn primary" data-test="pickup" @click="m.rentalPickup(b.id)"><Camera :size="16" /> I picked it up</button>
              <button v-if="b.status === 'picked_up'" class="btn primary" data-test="return" @click="m.rentalReturn(b.id)"><PackageCheck :size="16" /> I returned it</button>
            </div>
          </section>
          <section class="panel">
            <h3 style="margin-bottom: 10px">Messages with {{ other.name.split(' ')[0] }}</h3>
            <ChatThread :thread-id="b.id" :with-name="other.name.split(' ')[0]" />
          </section>
        </div>
        <aside class="side-col stack" style="--gap: 16px">
          <section class="panel escrow">
            <p class="row small"><Lock :size="16" /> <b>Deposit</b></p>
            <PriceTag :amount="money(b.deposit, m.currency)" size="lg" tone="moss" />
            <p class="small muted">{{ b.status === 'returned' ? 'Released back to your card.' : 'Held, not charged. Released when the tool comes back.' }}</p>
          </section>
          <section class="panel">
            <h3>Activity</h3>
            <ol class="events">
              <li v-for="(e, i) in [...b.events].reverse()" :key="i"><span class="small muted">{{ dayLabel(e.at) }}, {{ clock(e.at) }}</span><span>{{ eventText(e) }}</span></li>
            </ol>
          </section>
        </aside>
      </div>
    </template>

    <Sheet v-if="disputing" title="Report a problem" @close="disputing = false">
      <p class="small muted" style="margin-bottom: 10px">The payment is frozen while our team reviews the timer log, messages and photos. Most cases are settled within 2 days.</p>
      <textarea v-model="disputeText" class="input" placeholder="What is wrong with the job?" data-test="dispute-text"></textarea>
      <button class="btn danger block" style="margin-top: 12px" :disabled="disputeText.trim().length < 10" data-test="confirm-dispute" @click="dispute">Freeze payment and open a dispute</button>
    </Sheet>
  </div>
  <div v-else class="page"><p>Booking not found. <RouterLink to="/bookings">Back to bookings</RouterLink></p></div>
</template>

<style scoped>
.head { align-items: flex-start; margin-bottom: 18px; flex-wrap: wrap; }
.who { margin-top: 10px; }
.pill.big { font-size: 14px; padding: 6px 14px; }
.timeline { margin-bottom: 16px; }
.cols { display: grid; grid-template-columns: 1fr 320px; gap: 16px; align-items: start; }
.work { display: grid; gap: 16px; }
.live { display: inline-flex; align-items: center; gap: 6px; font-weight: 700; color: var(--moss); font-size: 14px; }
.dotlive { width: 9px; height: 9px; border-radius: 50%; background: #2fa37a; animation: pulse 1.4s infinite; }
@keyframes pulse { 50% { box-shadow: 0 0 0 6px rgba(47, 163, 122, .18); } }
.clock { display: grid; gap: 4px; padding: 18px; border-radius: 14px; background: #f1f4f1; border: 1px solid var(--line); }
.clock .t { font-family: var(--display); font-size: clamp(40px, 6vw, 56px); font-weight: 700; line-height: 1; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.clock.on { background: #e5f1ea; border-color: #bcdac9; }
.clock .c { color: var(--muted); font-weight: 600; }
.entries h3 { font-size: 15px; margin-bottom: 4px; }
.entries li { padding: 8px 0; }
.addmat { display: grid; grid-template-columns: 1fr 110px auto; gap: 8px; margin-top: 8px; }
.invoice { display: grid; gap: 14px; }
.inl { display: inline; vertical-align: -3px; margin-right: 4px; }
.approve { padding-top: 4px; }
.paid h2 { margin-bottom: 12px; }
.stars-pick { display: flex; gap: 4px; margin: 10px 0; }
.stars-pick button { border: 0; background: none; padding: 2px; color: #c9ced3; cursor: pointer; }
.stars-pick button.on { color: #d39b0c; }
.msg { font-size: 15px; color: var(--ink-2); padding-left: 14px; border-left: 3px solid var(--line); margin-top: 8px; }
.escrow { display: grid; gap: 10px; justify-items: start; }
.events { list-style: none; margin: 10px 0 0; padding: 0; display: grid; gap: 10px; }
.events li { display: grid; gap: 1px; padding-left: 14px; border-left: 2px solid var(--line); font-size: 14px; }
.checklist { list-style: none; padding: 0; margin: 12px 0 0; display: grid; gap: 14px; }
.checklist li { display: flex; gap: 12px; align-items: flex-start; color: var(--muted); }
.checklist li.done { color: var(--ink); }
.checklist li.done > svg { color: var(--moss); }
@media (max-width: 1000px) { .cols { grid-template-columns: 1fr; } }
</style>
