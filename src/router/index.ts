import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import KasirView from '../views/KasirView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'login',
      component: LoginView,
    },
    {
      path: '/kasir',
      name: 'kasir',
      component: KasirView,
    },
    {
      path: '/reports',
      name: 'reports',
      component: () => import('../views/Laporan.vue'),
    },
    {
      path: '/produk',
      name: 'produk',
      component: () => import('../views/BarangView.vue'),
    },
    {
      path: '/customers',
      name: 'customers',
      component: () => import('../views/PelangganView.vue'),
      meta: { requiresAuth: true },
    },
  ],
})

router.beforeEach((to) => {
  const isAuthenticated = !!localStorage.getItem('access_token')

  if (to.name !== 'login' && !isAuthenticated) {
    return { name: 'login' }
  }

  if (to.name === 'login' && isAuthenticated) {
    return { name: 'kasir' }
  }
})

export default router
