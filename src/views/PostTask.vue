<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ChevronLeft } from 'lucide-vue-next'
import { useMarket } from '../stores/market.js'
import { CATEGORIES, DISTRICTS } from '../data/seed.js'
import { money } from '../lib/format.js'
import CatIcon from '../components/CatIcon.vue'
import PriceTag from '../components/PriceTag.vue'

const m = useMarket()
const router = useRouter()
const step = ref(1)
const SUGGEST = { assembly: [60, 110], repairs: [50, 90], moving: [80, 150], garden: [30, 60], cleaning: [70, 160] }
const WHEN = ['Today', 'Tomorrow', 'This weekend', 'Next week', 'Flexible']

const f = reactive({ title: '', category: 'assembly', details: '', district: 'linden', when: 'This weekend', budgetMin: 60, budgetMax: 110 })
const touched = ref(false)

const ok1 = computed(() => f.title.trim().length >= 6 && f.details.trim().length >= 10)
const ok3 = computed(() => Number(f.budgetMin) > 0 && Number(f.budgetMax) >= Number(f.budgetMin))

function pickCat(id) {
  f.category = id
  ;[f.budgetMin, f.budgetMax] = SUGGEST[id]
}
function next() {
  touched.value = true
  if (step.value === 1 && !ok1.value) return
  touched.value = false
  step.value += 1
}
function submit() {
  if (!ok3.value) { touched.value = true; return }
  const id = m.postTask(f)
  router.push(`/task/${id}`)
}
function useExample() {
  Object.assign(f, { title: 'Put up a 3 m curtain rail', category: 'assembly', details: 'Bay window in the bedroom. Rail and brackets are bought, need drilling into plaster.' })
  ;[f.budgetMin, f.budgetMax] = SUGGEST.assembly
}
</script>

<template>
  <div class="page post">
    <RouterLink to="/" class="back"><ChevronLeft :size="18" /> Explore</RouterLink>
    <header class="page-head">
      <h1>Post a task</h1>
      <p>Three short steps. Pros nearby see it straight away and send fixed or hourly offers. You pay nothing until you accept one.</p>
    </header>

    <ol class="progress" aria-label="Steps">
      <li v-for="(s, i) in ['What you need', 'Where and when', 'Budget']" :key="s" :class="{ on: step === i + 1, done: step > i + 1 }"><span>{{ i + 1 }}</span>{{ s }}</li>
    </ol>

    <form class="panel form" @submit.prevent="step < 3 ? next() : submit()">
      <template v-if="step === 1">
        <div class="field">
          <span>Category</span>
          <div class="cats" role="radiogroup" aria-label="Category">
            <button v-for="c in CATEGORIES" :key="c.id" type="button" role="radio" :aria-checked="f.category === c.id" :class="{ on: f.category === c.id }" @click="pickCat(c.id)">
              <CatIcon :name="c.icon" :size="22" /> {{ c.name }}
            </button>
          </div>
        </div>
        <label class="field">
          <span>Title</span>
          <input v-model="f.title" class="input" maxlength="70" placeholder="For example: Assemble a bed frame" data-test="task-title" />
          <small v-if="touched && f.title.trim().length < 6" class="err">Add a short title, at least 6 characters.</small>
        </label>
        <label class="field">
          <span>Details</span>
          <textarea v-model="f.details" class="input" maxlength="400" placeholder="Size, materials, access, anything a pro should know" data-test="task-details"></textarea>
          <small v-if="touched && f.details.trim().length < 10" class="err">A sentence or two helps pros give an exact price.</small>
          <small v-else>Do not share your phone number or address here. You can share them after booking.</small>
        </label>
        <button type="button" class="btn ghost small example" @click="useExample">Fill in an example</button>
      </template>

      <template v-if="step === 2">
        <label class="field">
          <span>Area</span>
          <select v-model="f.district" class="input">
            <option v-for="d in DISTRICTS" :key="d.id" :value="d.id">{{ d.name }}</option>
          </select>
          <small>Pros see the area only. Your exact address is shared after you book.</small>
        </label>
        <div class="field">
          <span>When</span>
          <div class="chips" role="radiogroup" aria-label="When">
            <button v-for="w in WHEN" :key="w" type="button" role="radio" :aria-checked="f.when === w" :class="{ on: f.when === w }" @click="f.when = w">{{ w }}</button>
          </div>
        </div>
      </template>

      <template v-if="step === 3">
        <div class="budget">
          <label class="field"><span>From</span><input v-model.number="f.budgetMin" type="number" min="5" step="5" class="input" /></label>
          <label class="field"><span>Up to</span><input v-model.number="f.budgetMax" type="number" min="5" step="5" class="input" /></label>
        </div>
        <small v-if="touched && !ok3" class="err">The top of the range must be at least the start.</small>
        <p class="small muted">Similar {{ CATEGORIES.find((c) => c.id === f.category).name.toLowerCase() }} jobs in Kestrel Bay usually cost {{ money(SUGGEST[f.category][0], m.currency) }} to {{ money(SUGGEST[f.category][1], m.currency) }}.</p>
        <div class="summary">
          <h3>{{ f.title || 'Your task' }}</h3>
          <p class="muted small">{{ DISTRICTS.find((d) => d.id === f.district).name }}, {{ f.when.toLowerCase() }}</p>
          <PriceTag :amount="`${money(Number(f.budgetMin) || 0, m.currency)}–${money(Number(f.budgetMax) || 0, m.currency).replace(/[^\d.,]/g, '')}`" />
        </div>
      </template>

      <div class="actions spread">
        <button v-if="step > 1" type="button" class="btn ghost" @click="step -= 1">Back</button>
        <span v-else></span>
        <button v-if="step < 3" type="submit" class="btn primary" data-test="next-step">Continue</button>
        <button v-else type="submit" class="btn primary" data-test="publish-task">Post task</button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.post { max-width: 760px; }
.progress { list-style: none; padding: 0; margin: 0 0 16px; display: flex; gap: 18px; flex-wrap: wrap; }
.progress li { display: flex; align-items: center; gap: 8px; color: var(--muted); font-weight: 600; font-size: 14px; }
.progress span { width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; border: 2px solid var(--line-2); font-size: 12.5px; }
.progress li.on { color: var(--ink); }
.progress li.on span { border-color: var(--moss); color: var(--moss); }
.progress li.done span { background: var(--moss); border-color: var(--moss); color: #fff; }
.form { display: grid; gap: 18px; padding: 24px; }
.cats { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
.cats button { display: grid; justify-items: center; gap: 6px; padding: 14px 6px; border: 1.5px solid var(--line-2); border-radius: 12px; background: var(--surface); font-weight: 600; font-size: 13.5px; cursor: pointer; }
.cats button.on { border-color: var(--moss); background: var(--moss-soft); color: var(--moss-ink); box-shadow: inset 0 0 0 1px var(--moss); }
.chips { display: flex; flex-wrap: wrap; gap: 8px; }
.chips button { border: 1.5px solid var(--line-2); background: var(--surface); border-radius: 999px; padding: 8px 14px; font-weight: 600; cursor: pointer; min-height: 40px; }
.chips button.on { background: var(--ink); border-color: var(--ink); color: #fff; }
.err { color: var(--brick) !important; font-weight: 600; }
.example { justify-self: start; color: var(--moss); padding: 0; min-height: 0; }
.budget { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.summary { display: grid; gap: 8px; justify-items: start; padding: 16px; border: 1.5px dashed var(--line-2); border-radius: 12px; }
.actions { border-top: 1px solid var(--line); padding-top: 16px; }
@media (max-width: 640px) { .cats { grid-template-columns: repeat(3, 1fr); } }
</style>
