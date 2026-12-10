<script setup>
import { ref } from 'vue'
import {
  ArrowRight,
  Building2,
  Check,
  LayoutDashboard,
  Mail,
  ShieldCheck,
} from 'lucide-vue-next'
import BrandMark from '@/components/BrandMark.vue'
import SchoolSearchBox from '@/components/SchoolSearchBox.vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()

// Interactive Editorial Workflow Selector
const activeWorkflow = ref(0)
const workflows = [
  {
    step: '01',
    title: 'Passwordless OTP & Student Verification',
    summary:
      'Parents and sponsors sign in with a 6-digit email code—no passwords to forget. Look up any student by school and admission number to view their exact term balance.',
    points: [
      'Same single flow registers new sponsors and signs in returning ones',
      'New accounts complete their receipt name once before paying',
      'Supports active students as well as arrears for graduated or transferred records',
    ],
  },
  {
    step: '02',
    title: 'Locked Payment Quotes & Official PDF Receipts',
    summary:
      'Price any full, partial, or advance payment in KES before triggering an M-Pesa prompt on the sponsor’s phone, with an immutable journal entry and downloadable receipt.',
    points: [
      'Quotes lock fee pricing for 15 minutes with idempotent payment initiation',
      'Live status tracking from PROCESSING to CREDITED on the student ledger',
      'Official PDF receipts stored and downloadable anytime by admission number',
    ],
  },
  {
    step: '03',
    title: 'School Fee Structures, Payouts & Reconciliation',
    summary:
      'Bursars upload termly rosters, set fees by class grade, and follow every shilling from collection through settlement batches to verified bank or M-Pesa accounts.',
    points: [
      'Bulk student uploads up to 1,000 rows matched by admission number',
      'Payouts release exclusively to staff-verified school settlement accounts',
      'Daily exception detection catches mismatches and keeps ledgers balanced',
    ],
  },
]
</script>

<template>
  <div class="min-h-screen bg-canvas text-ink-900 flex flex-col">
    <!-- Top Bar -->
    <header class="sticky top-0 z-30 bg-canvas/90 backdrop-blur-md border-b border-line">
      <div class="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
        <RouterLink to="/" class="shrink-0 focus:outline-none">
          <BrandMark show-subtitle />
        </RouterLink>

        <nav class="hidden md:flex items-center gap-8 text-[13px] font-medium text-ink-500">
          <a href="#directory" class="hover:text-ink-900 transition-colors">School Directory</a>
          <a href="#workflows" class="hover:text-ink-900 transition-colors">How It Works</a>
          <a href="#operations" class="hover:text-ink-900 transition-colors">For Bursars</a>
        </nav>

        <div class="flex items-center gap-2.5">
          <template v-if="auth.isAuthenticated">
            <RouterLink
              to="/dashboard"
              class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-mint-500 hover:bg-mint-600 text-white text-[13px] font-semibold transition-colors"
            >
              <LayoutDashboard class="w-4 h-4" />
              Open Dashboard
            </RouterLink>
          </template>
          <template v-else>
            <RouterLink
              to="/login?mode=admin"
              class="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-line-strong bg-white hover:bg-surface-soft text-ink-700 text-[13px] font-medium transition-colors"
            >
              School Console
            </RouterLink>
            <RouterLink
              to="/login"
              class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-mint-500 hover:bg-mint-600 text-white text-[13px] font-semibold transition-colors"
            >
              Sponsor Sign In
              <ArrowRight class="w-3.5 h-3.5" />
            </RouterLink>
          </template>
        </div>
      </div>
    </header>

    <!-- Editorial Hero + Curated Photography Showcase -->
    <section class="border-b border-line bg-gradient-to-b from-canvas to-white/60">
      <div class="max-w-7xl mx-auto px-5 sm:px-8 pt-12 pb-16 lg:pt-16 lg:pb-20">
        <div class="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <!-- Left Editorial Column -->
          <div class="lg:col-span-5">
            <div class="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-mint-700">
              <span class="w-2 h-2 rounded-full bg-mint-500"></span>
              Direct School Fee Infrastructure
            </div>

            <h1 class="mt-4 font-display text-3xl sm:text-[42px] font-bold tracking-[-0.025em] text-ink-900 leading-[1.14]">
              School fees, settled directly and reconciled cleanly.
            </h1>

            <p class="mt-5 text-[15px] text-ink-500 leading-relaxed max-w-lg">
              Sponsors sign in via email OTP, look up their student’s current balance, and pay via M-Pesa with official PDF receipts. Bursars track every class structure and settlement batch in one calm workspace.
            </p>

            <div class="mt-7 flex flex-wrap items-center gap-3">
              <RouterLink
                to="/login"
                class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-mint-500 hover:bg-mint-600 text-white font-semibold text-sm transition-colors shadow-[0_2px_8px_rgba(24,180,139,0.24)]"
              >
                <Mail class="w-4 h-4" />
                Sign in with Email OTP
              </RouterLink>
              <RouterLink
                to="/login?mode=admin"
                class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-surface-soft border border-line-strong text-ink-900 font-semibold text-sm transition-colors"
              >
                <Building2 class="w-4 h-4 text-ink-500" />
                School &amp; Staff Console
              </RouterLink>
            </div>

            <!-- Quiet Spec Bar -->
            <div class="mt-9 pt-6 border-t border-line grid grid-cols-3 gap-4">
              <div>
                <p class="font-display text-sm font-bold text-ink-900 tabular-nums">6-digit OTP</p>
                <p class="text-xs text-ink-500 mt-0.5">Passwordless email auth</p>
              </div>
              <div>
                <p class="font-display text-sm font-bold text-ink-900 tabular-nums">15-min lock</p>
                <p class="text-xs text-ink-500 mt-0.5">Transparent KES quotes</p>
              </div>
              <div>
                <p class="font-display text-sm font-bold text-ink-900">Verified only</p>
                <p class="text-xs text-ink-500 mt-0.5">Audited school payouts</p>
              </div>
            </div>
          </div>

          <!-- Right Editorial Photography Composition -->
          <div class="lg:col-span-7">
            <div class="grid sm:grid-cols-12 gap-4 items-stretch">
              <!-- Primary Parent & Student Photo -->
              <div class="sm:col-span-7 relative rounded-2xl overflow-hidden border border-line bg-white shadow-[0_18px_45px_-18px_rgba(20,44,36,0.14)]">
                <img
                  src="/ngemi-hero-parent.jpg"
                  alt="Kenyan parent and student reviewing school fees together on a smartphone"
                  class="w-full h-full min-h-[300px] sm:min-h-[410px] object-cover object-center"
                />
                <div class="absolute inset-x-3.5 bottom-3.5 rounded-xl bg-white/94 backdrop-blur-md border border-line px-4 py-3 shadow-xs">
                  <p class="text-xs font-semibold text-ink-900">For Parents &amp; Sponsors</p>
                  <p class="text-[11px] text-ink-500 mt-0.5">
                    Look up any verified school by admission number and pay directly via M-Pesa.
                  </p>
                </div>
              </div>

              <!-- Secondary Campus Photo + Trust Card -->
              <div class="sm:col-span-5 flex flex-col gap-4">
                <div class="flex-1 rounded-2xl overflow-hidden border border-line bg-white shadow-[0_12px_32px_-16px_rgba(20,44,36,0.12)]">
                  <img
                    src="/ngemi-campus.jpg"
                    alt="Students walking across a sunlit East African school campus courtyard"
                    class="w-full h-full min-h-[210px] object-cover object-center"
                  />
                </div>

                <div class="rounded-2xl bg-sage-50 border border-sage-100 p-5 flex flex-col justify-between">
                  <div class="flex items-center gap-2.5">
                    <div class="w-8 h-8 rounded-lg bg-mint-500/15 text-mint-700 flex items-center justify-center shrink-0">
                      <ShieldCheck class="w-4 h-4" />
                    </div>
                    <p class="text-xs font-semibold text-sage-800">Verified School Network</p>
                  </div>
                  <p class="mt-2.5 text-xs text-ink-600 leading-relaxed">
                    Every payment is credited to the student’s term ledger and settled straight to verified school accounts.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Live School Verification Directory -->
    <section id="directory" class="max-w-7xl mx-auto w-full px-5 sm:px-8 py-14">
      <div class="rounded-2xl bg-white border border-line p-6 sm:p-8 shadow-[0_2px_12px_rgba(24,46,38,0.03)]">
        <div class="grid lg:grid-cols-12 gap-8 items-start">
          <div class="lg:col-span-5">
            <p class="text-[11px] font-semibold uppercase tracking-[0.12em] text-mint-700">
              Live School Directory
            </p>
            <h2 class="mt-2 font-display text-2xl font-bold tracking-tight text-ink-900">
              Verify a school before you sign in.
            </h2>
            <p class="mt-2 text-sm text-ink-500 leading-relaxed">
              Start typing any school name or town to search instantly. Only <strong class="font-semibold text-ink-900">Verified</strong> schools accept live fee payments; schools <strong class="font-semibold text-ink-900">Under Review</strong> are listed as onboarding.
            </p>
          </div>

          <div class="lg:col-span-7">
            <SchoolSearchBox />
          </div>
        </div>
      </div>
    </section>

    <!-- Editorial Split with School Office Photography & Workflow Accordion -->
    <section id="workflows" class="max-w-7xl mx-auto w-full px-5 sm:px-8 pb-16">
      <div class="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <!-- Left Photo Frame -->
        <div class="lg:col-span-6">
          <div class="relative rounded-2xl overflow-hidden border border-line bg-white shadow-sm">
            <img
              src="/ngemi-school-office.jpg"
              alt="School administrator reviewing student fee records on laptop"
              class="w-full h-[360px] sm:h-[420px] object-cover object-center"
            />
            <div class="absolute inset-x-4 bottom-4 rounded-xl bg-white/95 backdrop-blur-md border border-line p-4 shadow-sm flex items-center justify-between gap-4">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-9 h-9 rounded-lg bg-mint-500/12 text-mint-700 flex items-center justify-center shrink-0">
                  <ShieldCheck class="w-5 h-5" />
                </div>
                <div class="min-w-0">
                  <p class="text-xs font-semibold text-ink-900 truncate">
                    Dedicated school accounting &amp; payouts
                  </p>
                  <p class="text-[11px] text-ink-500 truncate">
                    Settlement batches release only to staff-verified accounts
                  </p>
                </div>
              </div>
              <span class="hidden sm:inline-flex px-2.5 py-1 rounded-full bg-sage-100 text-[11px] font-semibold text-sage-800 shrink-0">
                Audit Trail
              </span>
            </div>
          </div>
        </div>

        <!-- Right Interactive 3-Step Workflow List -->
        <div id="operations" class="lg:col-span-6">
          <p class="text-[11px] font-semibold uppercase tracking-[0.12em] text-mint-700">
            Built For Clarity
          </p>
          <h2 class="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink-900">
            One ledger connecting parents, schools, and finance teams.
          </h2>

          <div class="mt-7 divide-y divide-line border-t border-b border-line">
            <div
              v-for="(item, index) in workflows"
              :key="item.step"
              class="py-5"
            >
              <button
                type="button"
                class="w-full flex items-start justify-between gap-4 text-left cursor-pointer group"
                @click="activeWorkflow = index"
              >
                <div class="flex items-start gap-4">
                  <span
                    class="font-display text-xs font-bold tabular-nums px-2 py-1 rounded-md transition-colors mt-0.5"
                    :class="
                      activeWorkflow === index
                        ? 'bg-mint-500 text-white'
                        : 'bg-surface-soft text-ink-500 border border-line'
                    "
                  >
                    {{ item.step }}
                  </span>
                  <div>
                    <h3 class="font-display text-base font-bold text-ink-900 group-hover:text-mint-700 transition-colors">
                      {{ item.title }}
                    </h3>
                    <p v-if="activeWorkflow === index" class="mt-2 text-sm text-ink-500 leading-relaxed">
                      {{ item.summary }}
                    </p>
                    <ul v-if="activeWorkflow === index" class="mt-3 space-y-1.5">
                      <li
                        v-for="point in item.points"
                        :key="point"
                        class="flex items-start gap-2 text-xs text-ink-700"
                      >
                        <Check class="w-3.5 h-3.5 text-mint-600 shrink-0 mt-0.5" />
                        <span>{{ point }}</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Quiet Closing CTA -->
    <section class="max-w-7xl mx-auto w-full px-5 sm:px-8 pb-16">
      <div class="rounded-2xl bg-sage-50 border border-sage-100 px-6 py-8 sm:px-10 sm:py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div class="max-w-xl">
          <h2 class="font-display text-2xl font-bold text-ink-900">
            Ready to access your Ngemi workspace?
          </h2>
          <p class="mt-1.5 text-sm text-ink-500">
            Sign in with your email OTP to view linked students and pay fees, or open the school console with your staff credentials.
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-3 shrink-0">
          <RouterLink
            to="/login"
            class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-mint-500 hover:bg-mint-600 text-white font-semibold text-sm transition-colors"
          >
            Sponsor Sign In
            <ArrowRight class="w-4 h-4" />
          </RouterLink>
          <RouterLink
            to="/login?mode=admin"
            class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-surface-soft border border-line-strong text-ink-900 font-semibold text-sm transition-colors"
          >
            School Console
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- Refined Footer -->
    <footer class="mt-auto border-t border-line bg-white">
      <div class="max-w-7xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div class="space-y-1.5">
          <BrandMark size="sm" show-subtitle />
          <p class="text-xs text-ink-400">
            Direct school fee payments, student ledgers, and verified school settlements.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-6 text-xs font-medium text-ink-500">
          <a href="#directory" class="hover:text-ink-900">School Directory</a>
          <a href="#workflows" class="hover:text-ink-900">How It Works</a>
          <RouterLink to="/login" class="hover:text-ink-900">Sponsor OTP</RouterLink>
          <RouterLink to="/login?mode=admin" class="hover:text-ink-900">School Console</RouterLink>
        </div>
      </div>
    </footer>
  </div>
</template>
