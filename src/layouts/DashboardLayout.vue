<script setup>
import { computed, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Bell,
  Building2,
  CalendarDays,
  CreditCard,
  FileSpreadsheet,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  ReceiptText,
  Scale,
  Search,
  Settings,
  Users,
  Wallet,
  X,
} from 'lucide-vue-next'
import BrandMark from '@/components/BrandMark.vue'
import { useAuthStore } from '@/stores/auth'
import { formatWalletAmount, useWalletStore } from '@/stores/wallet'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const wallet = useWalletStore()

onUnmounted(() => wallet.$reset())

watch(() => auth.isAuthenticated, (signedIn) => {
  if (!signedIn && route.meta.requiresAuth) {
    router.replace({ name: 'login', query: { redirect: route.fullPath } })
  }
})

const mobileSidebarOpen = ref(false)
const searchQuery = ref('')

const sponsorNav = [
  { label: 'My Students', icon: GraduationCap, to: { name: 'sponsor-students' } },
  { label: 'Wallet', icon: Wallet, to: { name: 'sponsor-wallet' } },
  { label: 'Pay School Fees', icon: CreditCard, active: false, badge: 'Soon' },
  { label: 'Payment History', icon: Wallet, to: { name: 'sponsor-payments' } },
  { label: 'Receipts', icon: ReceiptText, to: { name: 'sponsor-receipts' } },
  { label: 'Profile & Notifications', icon: Settings, to: { name: 'sponsor-settings' } },
]

const adminNav = [
  { label: 'Dashboard', icon: LayoutDashboard, active: true, badge: null },
  { label: 'Schools', icon: Building2, active: false, badge: 'Soon' },
  { label: 'Students', icon: GraduationCap, active: false, badge: 'Soon' },
  { label: 'Academic Terms & Fees', icon: CalendarDays, active: false, badge: 'Soon' },
  { label: 'Payments', icon: Wallet, active: false, badge: 'Soon' },
  { label: 'Settlement Batches', icon: FileSpreadsheet, active: false, badge: 'Soon' },
  { label: 'Reconciliation', icon: Scale, active: false, badge: 'Soon' },
  { label: 'Sponsors', icon: Users, active: false, badge: 'Soon' },
]

const navItems = computed(() => (auth.roleType === 'admin' ? adminNav : sponsorNav))

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good Morning'
  if (hour < 17) return 'Good Afternoon'
  return 'Good Evening'
})

const roleBadge = computed(() => {
  if (auth.roleType === 'admin') {
    if (auth.user?.is_staff) return 'Ngemi Staff'
    return 'School Console'
  }
  return 'Sponsor Account'
})

async function handleSignOut() {
  await auth.logout()
  await router.push('/login')
}
</script>

<template>
  <div class="min-h-screen bg-canvas flex">
    <!-- Mobile Backdrop -->
    <div
      v-if="mobileSidebarOpen"
      class="fixed inset-0 z-40 bg-ink-900/25 backdrop-blur-xs lg:hidden"
      @click="mobileSidebarOpen = false"
    />

    <!-- Left Sidebar (TeamHub Style) -->
    <aside
      class="fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-line flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 shrink-0"
      :class="mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'"
    >
      <div>
        <!-- Brand Row -->
        <div class="h-18 px-5 flex items-center justify-between border-b border-line/60">
          <RouterLink to="/" class="focus:outline-none">
            <BrandMark show-subtitle />
          </RouterLink>
          <button
            type="button"
            class="lg:hidden p-1.5 rounded-lg text-ink-500 hover:bg-surface-soft"
            @click="mobileSidebarOpen = false"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Navigation List -->
        <nav class="p-3.5 space-y-1">
          <component
            v-for="item in navItems"
            :key="item.label"
            :is="item.to ? 'RouterLink' : 'button'"
            :to="item.to"
            :type="item.to ? undefined : 'button'"
            @click="mobileSidebarOpen = false"
            class="w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all text-left"
            :class="
              item.active || item.to?.name === $route.name
                ? 'bg-mint-500 text-white shadow-xs font-semibold'
                : 'text-ink-500 hover:bg-surface-soft hover:text-ink-900 cursor-default'
            "
          >
            <span class="flex items-center gap-3 min-w-0">
              <component :is="item.icon" class="w-[18px] h-[18px] shrink-0" />
              <span class="truncate">{{ item.label }}</span>
            </span>
            <span
              v-if="item.badge"
              class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-surface-soft text-ink-400 border border-line"
            >
              {{ item.badge }}
            </span>
          </component>
        </nav>
      </div>

      <!-- Bottom Account & Logout -->
      <div class="p-3.5 border-t border-line space-y-2">
        <div class="rounded-xl bg-sage-50 border border-sage-100 px-3.5 py-2.5">
          <p class="text-[11px] font-semibold text-sage-800">{{ roleBadge }}</p>
          <p class="text-xs text-ink-500 truncate mt-0.5">
            {{ auth.user?.email || auth.user?.identifier || auth.displayName }}
          </p>
        </div>
        <button
          type="button"
          class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-ink-500 hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer"
          @click="handleSignOut"
        >
          <LogOut class="w-[18px] h-[18px]" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>

    <!-- Main Workspace Column -->
    <div class="flex-1 min-w-0 flex flex-col">
      <!-- Top Bar -->
      <header class="sticky top-0 z-30 bg-canvas/90 backdrop-blur-md border-b border-line/80 px-4 sm:px-7 py-3.5">
        <div class="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div class="flex items-center gap-3 min-w-0">
            <button
              type="button"
              class="lg:hidden p-2 rounded-xl bg-white border border-line text-ink-700 hover:bg-surface-soft"
              aria-label="Open menu"
              @click="mobileSidebarOpen = true"
            >
              <Menu class="w-5 h-5" />
            </button>
            <div class="min-w-0">
              <p class="text-xs font-medium text-ink-400 truncate">
                Welcome back, {{ auth.displayName }}
              </p>
              <h1 class="font-display text-lg sm:text-xl font-bold text-ink-900 truncate">
                {{ greeting }}
              </h1>
            </div>
          </div>

          <!-- Search + Utilities + User Pill -->
          <div class="flex items-center gap-2.5 sm:gap-3">
            <div class="hidden md:flex items-center relative w-40 xl:w-64">
              <Search class="w-4 h-4 text-ink-400 absolute left-3.5 pointer-events-none" />
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Search anything"
                class="w-full pl-9 pr-4 py-2 rounded-full bg-white border border-line text-xs text-ink-900 placeholder:text-ink-400 focus:outline-none focus:border-mint-500 focus:ring-2 focus:ring-mint-500/15"
              />
            </div>

            <RouterLink
              v-if="auth.roleType === 'sponsor'"
              :to="{ name: 'sponsor-wallet' }"
              class="inline-flex shrink-0 items-center gap-2 rounded-xl border border-mint-200 bg-mint-50 px-2.5 py-1.5 text-mint-800 hover:bg-mint-100"
            >
              <Wallet aria-hidden="true" class="hidden size-4 shrink-0 sm:block" />
              <span>
                <span class="block text-[10px] font-medium">Demo wallet</span>
                <span class="block text-xs font-semibold tabular-nums whitespace-nowrap">{{ formatWalletAmount(wallet.balance) }}</span>
              </span>
            </RouterLink>

            <button
              type="button"
              title="Notifications"
              @click="auth.roleType === 'sponsor' && router.push({ name: 'sponsor-settings', hash: '#notifications' })"
              class="w-9 h-9 rounded-full bg-white border border-line flex items-center justify-center text-ink-500 hover:text-ink-900 hover:border-line-strong transition-colors"
            >
              <Bell class="w-4 h-4" />
            </button>

            <button
              type="button"
              title="Preferences"
              @click="auth.roleType === 'sponsor' && router.push({ name: 'sponsor-settings' })"
              class="hidden sm:flex w-9 h-9 rounded-full bg-white border border-line flex items-center justify-center text-ink-500 hover:text-ink-900 hover:border-line-strong transition-colors"
            >
              <Settings class="w-4 h-4" />
            </button>

            <div class="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full bg-white border border-line">
              <div class="w-7 h-7 rounded-full bg-mint-500 text-white text-xs font-bold flex items-center justify-center shrink-0">
                {{ auth.initials }}
              </div>
              <div class="hidden sm:block text-left leading-tight">
                <p class="text-xs font-semibold text-ink-900 max-w-[120px] truncate">
                  {{ auth.displayName }}
                </p>
                <p class="text-[10px] text-ink-400">{{ roleBadge }}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <!-- Page Content -->
      <main class="flex-1 px-4 sm:px-7 py-6">
        <div class="max-w-7xl mx-auto">
          <RouterView />
        </div>
      </main>
    </div>
  </div>
</template>
