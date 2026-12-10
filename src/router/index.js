import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const LandingView = () => import('@/views/LandingView.vue')
const LoginView = () => import('@/views/LoginView.vue')
const DashboardLayout = () => import('@/layouts/DashboardLayout.vue')
const DashboardView = () => import('@/views/DashboardView.vue')
const SponsorStudentsView = () => import('@/views/SponsorStudentsView.vue')
const SponsorSettingsView = () => import('@/views/SponsorSettingsView.vue')
const SponsorPaymentRecordsView = () => import('@/views/SponsorPaymentRecordsView.vue')
const SponsorWalletView = () => import('@/views/SponsorWalletView.vue')

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to) {
    if (to.hash) {
      return { el: to.hash, behavior: 'smooth' }
    }
    return { top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'landing',
      component: LandingView,
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: { guestOnly: true },
    },
    {
      path: '/dashboard',
      component: DashboardLayout,
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'dashboard',
          component: DashboardView,
        },
        {
          path: 'students',
          name: 'sponsor-students',
          component: SponsorStudentsView,
          meta: { sponsorOnly: true },
        },
        {
          path: 'settings',
          name: 'sponsor-settings',
          component: SponsorSettingsView,
          meta: { sponsorOnly: true },
        },
        {
          path: 'wallet',
          name: 'sponsor-wallet',
          component: SponsorWalletView,
          meta: { sponsorOnly: true },
        },
        {
          path: 'payments',
          name: 'sponsor-payments',
          component: SponsorPaymentRecordsView,
          meta: { sponsorOnly: true },
        },
        {
          path: 'receipts',
          name: 'sponsor-receipts',
          component: SponsorPaymentRecordsView,
          props: { receipts: true },
          meta: { sponsorOnly: true },
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  await auth.hydrate()

  if (to.meta.requiresAuth && (!auth.isAuthenticated || auth.needsProfileCompletion)) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.meta.sponsorOnly && auth.roleType !== 'sponsor') return { name: 'dashboard' }
  if (to.name === 'dashboard' && auth.roleType === 'sponsor') return { name: 'sponsor-students' }

  if (to.meta.guestOnly && auth.isAuthenticated && !auth.needsProfileCompletion) {
    if (auth.roleType === 'sponsor' && typeof to.query.school === 'string') {
      return { name: 'sponsor-students', query: to.query }
    }
    return { name: 'dashboard' }
  }

  return true
})

export default router
