<script setup>
import { computed, ref } from 'vue'
import {
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  GraduationCap,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()

// Role-aware KPI cards matching TeamHub's signature soft sage-mint footer banner
const kpiCards = computed(() => {
  if (auth.roleType === 'admin') {
    return [
      {
        label: 'Active Students',
        value: '—',
        suffix: 'enrolled',
        note: 'Connect admin_students.list_students next',
        icon: GraduationCap,
      },
      {
        label: 'Collection Rate',
        value: '—',
        suffix: 'this term',
        note: 'Term fee balances ready to wire',
        icon: Wallet,
      },
      {
        label: 'Pending Settlements',
        value: '—',
        suffix: 'batches',
        note: 'Track payouts & bank exports',
        icon: CreditCard,
      },
      {
        label: 'Open Exceptions',
        value: '—',
        suffix: 'to review',
        note: 'Daily reconciliation monitor',
        icon: ShieldCheck,
      },
    ]
  }

  return [
    {
      label: 'Linked Students',
      value: '—',
      suffix: 'students',
      note: 'Ready to connect sponsors.list_my_students',
      icon: GraduationCap,
    },
    {
      label: 'Term Fee Status',
      value: '—',
      suffix: 'overview',
      note: 'View balances & arrears per term',
      icon: Wallet,
    },
    {
      label: 'Payments Credited',
      value: '—',
      suffix: 'completed',
      note: 'M-Pesa STK & quote tracking',
      icon: CreditCard,
    },
    {
      label: 'KYC Verification',
      value: auth.user?.kyc_status || 'Pending',
      suffix: '',
      note:
        auth.user?.kyc_status === 'Verified'
          ? 'Your account is verified for payments'
          : 'Complete KYC review before paying fees',
      icon: ShieldCheck,
    },
  ]
})

// Mini Calendar widget (matching TeamHub center-left calendar)
const today = new Date()
const selectedDay = ref(today.getDate())
const currentMonthLabel = computed(() =>
  today.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
)

const calendarDays = computed(() => {
  const year = today.getFullYear()
  const month = today.getMonth()
  const firstDayOfWeek = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = []
  for (let i = 0; i < firstDayOfWeek; i++) {
    cells.push({ day: null, highlight: false })
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({
      day: d,
      isToday: d === today.getDate(),
      milestone: d === 5 || d === 15 || d === 28,
    })
  }
  return cells
})

// Collection Heatmap matrix (matching TeamHub Attendance Report)
const cadenceRows = ['Term 1', 'Term 2', 'Term 3', 'Holiday']
const cadenceCols = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
const cadenceLevels = [
  [1, 2, 3, 2, 1, 2],
  [2, 3, 4, 3, 2, 3],
  [1, 2, 3, 4, 3, 2],
  [1, 1, 2, 2, 1, 1],
]

function levelClass(level) {
  if (level === 4) return 'bg-mint-700'
  if (level === 3) return 'bg-mint-500'
  if (level === 2) return 'bg-mint-200'
  return 'bg-mint-100'
}

const upcomingMilestones = [
  {
    tag: 'Auth Ready',
    title: 'Email OTP & Console Session Active',
    time: 'Connected to ngemi.api.v1',
  },
  {
    tag: 'Next Feature',
    title: auth.roleType === 'admin' ? 'School & Student Roster Directory' : 'Student Lookup & Fee Quotes',
    time: 'Ready to implement',
  },
  {
    tag: 'Next Feature',
    title: auth.roleType === 'admin' ? 'Fee Structures & Settlement Batches' : 'M-Pesa Payment & PDF Receipts',
    time: 'Ready to implement',
  },
]
</script>

<template>
  <div class="space-y-5">
    <!-- Welcome / Milestone Banner -->
    <div class="calm-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-white via-white to-mint-50/60">
      <div class="flex items-start gap-3.5">
        <div class="w-10 h-10 rounded-xl bg-mint-500/12 text-mint-600 flex items-center justify-center shrink-0">
          <Sparkles class="w-5 h-5" />
        </div>
        <div>
          <div class="flex items-center gap-2 flex-wrap">
            <h2 class="font-display text-base font-bold text-ink-900">
              Your Ngemi workspace is authenticated and ready
            </h2>
            <span class="px-2.5 py-0.5 rounded-full bg-sage-100 text-[11px] font-semibold text-sage-800">
              {{ auth.roleType === 'admin' ? 'Console Session' : 'Sponsor Session' }}
            </span>
          </div>
          <p class="mt-1 text-xs sm:text-sm text-ink-500">
            Theme, routing, and OTP/console authentication are set up. Select which feature module we should wire up next (e.g. Student Lookup, Fee Payments, or School Admin).
          </p>
        </div>
      </div>

      <div class="flex items-center gap-2 shrink-0 text-xs font-semibold text-mint-700 bg-mint-50 border border-mint-100 px-3.5 py-2 rounded-xl">
        <Users class="w-4 h-4" />
        <span>{{ auth.user?.email || auth.displayName }}</span>
      </div>
    </div>

    <!-- Row 1: 4 KPI Cards (TeamHub Style with Soft Sage Footer) -->
    <section class="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <div
        v-for="card in kpiCards"
        :key="card.label"
        class="calm-card p-4 flex flex-col justify-between gap-3.5"
      >
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-xs font-medium text-ink-500">{{ card.label }}</p>
            <div class="mt-2 flex items-baseline gap-1.5">
              <span class="font-display text-2xl font-bold tabular-nums text-ink-900">
                {{ card.value }}
              </span>
              <span v-if="card.suffix" class="text-xs font-medium text-ink-400">
                {{ card.suffix }}
              </span>
            </div>
          </div>
          <div class="w-9 h-9 rounded-xl bg-surface-soft border border-line flex items-center justify-center text-ink-500 shrink-0">
            <component :is="card.icon" class="w-4 h-4" />
          </div>
        </div>

        <div class="rounded-xl bg-sage-100/80 px-3 py-2 text-xs font-medium text-sage-800">
          {{ card.note }}
        </div>
      </div>
    </section>

    <!-- Row 2: 3-Column Bento Grid matching TeamHub Layout -->
    <section class="grid lg:grid-cols-12 gap-4 items-start">
      <!-- Column 1: Calendar + Upcoming Milestones -->
      <div class="lg:col-span-4 space-y-4">
        <div class="calm-card p-5">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-display text-sm font-bold text-ink-900">{{ currentMonthLabel }}</h3>
            <div class="flex items-center gap-1">
              <button
                type="button"
                class="w-7 h-7 rounded-lg border border-line flex items-center justify-center text-ink-500 hover:bg-surface-soft"
                aria-label="Previous month"
              >
                <ChevronLeft class="w-4 h-4" />
              </button>
              <button
                type="button"
                class="w-7 h-7 rounded-lg border border-line flex items-center justify-center text-ink-500 hover:bg-surface-soft"
                aria-label="Next month"
              >
                <ChevronRight class="w-4 h-4" />
              </button>
            </div>
          </div>

          <div class="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-ink-400 mb-2">
            <span v-for="day in ['S', 'M', 'T', 'W', 'T', 'F', 'S']" :key="day">{{ day }}</span>
          </div>

          <div class="grid grid-cols-7 gap-1 text-center">
            <button
              v-for="(cell, idx) in calendarDays"
              :key="idx"
              type="button"
              :disabled="!cell.day"
              class="h-8 rounded-full text-xs font-medium tabular-nums flex items-center justify-center transition-colors"
              :class="[
                !cell.day && 'invisible',
                cell.day === selectedDay
                  ? 'bg-mint-500 text-white font-bold shadow-xs'
                  : cell.milestone
                    ? 'bg-mint-100 text-mint-700 font-semibold'
                    : 'text-ink-700 hover:bg-surface-soft',
              ]"
              @click="cell.day && (selectedDay = cell.day)"
            >
              {{ cell.day }}
            </button>
          </div>
        </div>

        <!-- Schedules / Roadmap Card -->
        <div class="calm-card p-5">
          <div class="flex items-center justify-between mb-3.5">
            <h3 class="font-display text-sm font-bold text-ink-900">Workspace Setup</h3>
            <span class="inline-flex items-center gap-1 text-[11px] font-semibold text-sage-800 bg-sage-100 px-2.5 py-1 rounded-lg">
              <CalendarDays class="w-3 h-3" />
              Phase 1
            </span>
          </div>

          <div class="space-y-3">
            <div
              v-for="item in upcomingMilestones"
              :key="item.title"
              class="rounded-xl border border-line bg-surface-soft/70 p-3"
            >
              <span class="text-[10px] font-semibold uppercase tracking-wider text-mint-700">
                {{ item.tag }}
              </span>
              <p class="mt-0.5 text-xs font-semibold text-ink-900">{{ item.title }}</p>
              <div class="mt-2 inline-flex items-center rounded-lg bg-sage-100 px-2 py-0.5 text-[10px] font-medium text-sage-800">
                {{ item.time }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Column 2: Cadence Matrix + Radial Status Card -->
      <div class="lg:col-span-4 space-y-4">
        <div class="calm-card p-5">
          <div class="flex items-center justify-between mb-3">
            <div>
              <h3 class="font-display text-sm font-bold text-ink-900">Collection Cadence</h3>
              <p class="text-[11px] text-ink-400 mt-0.5">Sample layout ready for live metrics</p>
            </div>
            <span class="px-2.5 py-1 rounded-lg bg-sage-100 text-[11px] font-semibold text-sage-800">
              This Term
            </span>
          </div>

          <div class="mt-4 space-y-2">
            <div
              v-for="(rowLabel, rIdx) in cadenceRows"
              :key="rowLabel"
              class="grid grid-cols-12 items-center gap-1.5"
            >
              <span class="col-span-3 text-[11px] font-medium text-ink-400">{{ rowLabel }}</span>
              <div class="col-span-9 grid grid-cols-6 gap-1.5">
                <div
                  v-for="(level, cIdx) in cadenceLevels[rIdx]"
                  :key="cIdx"
                  class="h-6 rounded-md transition-opacity hover:opacity-85"
                  :class="levelClass(level)"
                />
              </div>
            </div>

            <div class="grid grid-cols-12 gap-1.5 pt-1">
              <div class="col-span-3" />
              <div class="col-span-9 grid grid-cols-6 text-center text-[10px] text-ink-400">
                <span v-for="m in cadenceCols" :key="m">{{ m }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Radial Gauge Card -->
        <div class="calm-card p-5">
          <div class="flex items-center justify-between">
            <h3 class="font-display text-sm font-bold text-ink-900">Fee Clearance Target</h3>
            <ReceiptText class="w-4 h-4 text-ink-400" />
          </div>

          <div class="mt-4 flex items-center justify-between gap-4">
            <div>
              <p class="font-display text-3xl font-bold tabular-nums text-ink-900">73%</p>
              <p class="text-xs text-ink-400 mt-0.5">Demo gauge preview</p>
            </div>

            <!-- Semi-circular Gauge SVG -->
            <svg viewBox="0 0 120 68" class="w-28 h-16 shrink-0">
              <path
                d="M12,60 A48,48 0 0,1 108,60"
                fill="none"
                stroke="#E4ECE8"
                stroke-width="11"
                stroke-linecap="round"
              />
              <path
                d="M12,60 A48,48 0 0,1 90,22"
                fill="none"
                stroke="#18B48B"
                stroke-width="11"
                stroke-linecap="round"
              />
            </svg>
          </div>

          <div class="mt-4 rounded-xl bg-sage-100/80 px-3 py-2 text-xs font-medium text-sage-800">
            Live fee totals appear once students &amp; terms load
          </div>
        </div>
      </div>

      <!-- Column 3: Smooth Area Chart + Segmented Status Bar -->
      <div class="lg:col-span-4 space-y-4">
        <div class="calm-card p-5">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="font-display text-sm font-bold text-ink-900">Payments Trend</h3>
              <div class="mt-1 flex items-center gap-2">
                <span class="font-display text-2xl font-bold tabular-nums text-ink-900">89.5%</span>
                <span class="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-sage-100 text-[11px] font-semibold text-sage-800">
                  <ArrowUpRight class="w-3 h-3" />
                  +3.8%
                </span>
              </div>
            </div>
            <span class="px-2.5 py-1 rounded-lg bg-sage-100 text-[11px] font-semibold text-sage-800">
              Last 6 Months
            </span>
          </div>

          <div class="mt-4">
            <svg viewBox="0 0 280 120" class="w-full h-32 overflow-visible">
              <defs>
                <linearGradient id="dashAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#18B48B" stop-opacity="0.24" />
                  <stop offset="100%" stop-color="#18B48B" stop-opacity="0.0" />
                </linearGradient>
              </defs>
              <line x1="0" y1="30" x2="280" y2="30" stroke="#EDF2EF" stroke-dasharray="3 3" />
              <line x1="0" y1="65" x2="280" y2="65" stroke="#EDF2EF" stroke-dasharray="3 3" />
              <line x1="0" y1="100" x2="280" y2="100" stroke="#EDF2EF" stroke-dasharray="3 3" />
              <path
                d="M0,92 C35,88 55,66 90,68 C125,70 150,42 185,46 C220,50 245,24 280,28 L280,115 L0,115 Z"
                fill="url(#dashAreaFill)"
              />
              <path
                d="M0,92 C35,88 55,66 90,68 C125,70 150,42 185,46 C220,50 245,24 280,28"
                fill="none"
                stroke="#18B48B"
                stroke-width="2.5"
                stroke-linecap="round"
              />
              <circle cx="185" cy="46" r="4.5" fill="#FFFFFF" stroke="#18B48B" stroke-width="2.5" />
            </svg>
            <div class="flex justify-between text-[10px] text-ink-400 px-1">
              <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span>
            </div>
          </div>
        </div>

        <!-- Segmented Bar Card -->
        <div class="calm-card p-5">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-display text-sm font-bold text-ink-900">Fee Allocation</h3>
            <span class="text-xs text-ink-400">Preview</span>
          </div>

          <div class="h-3 w-full rounded-full bg-surface-soft overflow-hidden flex gap-0.5">
            <div class="h-full bg-mint-700 rounded-l-full w-[52%]" />
            <div class="h-full bg-mint-500 w-[26%]" />
            <div class="h-full bg-mint-200 w-[14%]" />
            <div class="h-full bg-sage-100 rounded-r-full w-[8%]" />
          </div>

          <div class="mt-4 grid grid-cols-2 gap-3 text-xs">
            <div class="flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full bg-mint-700" />
              <span class="text-ink-500">Tuition · 52%</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full bg-mint-500" />
              <span class="text-ink-500">Lunch · 26%</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full bg-mint-200" />
              <span class="text-ink-500">Transport · 14%</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full bg-sage-100 border border-line-strong" />
              <span class="text-ink-500">Activity · 8%</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
