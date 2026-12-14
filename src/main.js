import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './styles/fonts.css'
import './styles/main.css'
import App from './App.vue'
import { router } from './router.js'
import { useMarket } from './stores/market.js'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)
app.use(router)

const market = useMarket()
market.$subscribe(() => market.persist(), { detached: true })

// Opening a deep link for another role switches the demo to that role.
router.beforeEach((to) => {
  if (to.meta.role && market.role !== to.meta.role) market.setRole(to.meta.role)
})

app.mount('#app')
