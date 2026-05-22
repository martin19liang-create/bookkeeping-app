import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../views/Home.vue'),
    },
    {
      path: '/add',
      name: 'add',
      component: () => import('../views/AddRecord.vue'),
    },
    {
      path: '/stats',
      name: 'stats',
      component: () => import('../views/Stats.vue'),
    },
    {
      path: '/me',
      name: 'me',
      component: () => import('../views/Me.vue'),
    },
  ],
})

export default router
