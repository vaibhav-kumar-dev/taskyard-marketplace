import { createRouter, createWebHashHistory } from 'vue-router'
import Explore from './views/Explore.vue'
import PostTask from './views/PostTask.vue'
import TaskDetail from './views/TaskDetail.vue'
import ToolDetail from './views/ToolDetail.vue'
import Bookings from './views/Bookings.vue'
import BookingDetail from './views/BookingDetail.vue'
import ProviderBoard from './views/ProviderBoard.vue'
import Admin from './views/Admin.vue'
import About from './views/About.vue'

export const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', component: Explore, meta: { role: 'customer' } },
    { path: '/post', component: PostTask, meta: { role: 'customer' } },
    { path: '/task/:id', component: TaskDetail, props: true },
    { path: '/tool/:id', component: ToolDetail, props: true, meta: { role: 'customer' } },
    { path: '/bookings', component: Bookings },
    { path: '/booking/:id', component: BookingDetail, props: true },
    { path: '/pro', component: ProviderBoard, meta: { role: 'provider' } },
    { path: '/admin', component: Admin, meta: { role: 'admin' } },
    { path: '/about', component: About },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})
