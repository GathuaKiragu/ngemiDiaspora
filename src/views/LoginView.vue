<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-vue-next'
import BrandMark from '@/components/BrandMark.vue'
import OtpInput from '@/components/OtpInput.vue'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

// Mode: 'sponsor' | 'admin'
const mode = ref(route.query.mode === 'admin' ? 'admin' : 'sponsor')

// Sponsor OTP state
const sponsorStep = ref(
  auth.isAuthenticated && auth.needsProfileCompletion ? 'profile' : 'email',
) // 'email' | 'otp' | 'profile'
const sponsorEmail = ref('')
const otpCode = ref('')
const resendCooldown = ref(0)
let cooldownTimer = null

// Sponsor profile completion state
const fullName = ref('')
const phone = ref('')
const country = ref('Kenya')

// Admin Console state
const adminStep = ref('credentials') // 'credentials' | 'totp'
const adminEmail = ref('')
const adminPassword = ref('')
const showPassword = ref(false)
const totpLoginToken = ref('')
const totpCode = ref('')

// Shared UI state
const loading = ref(false)
const errorMessage = ref('')
const infoMessage = ref('')

const selectedSchool = computed(() => {
  if (!route.query.school_name) return null
  return {
    id: route.query.school || '',
    name: String(route.query.school_name),
  }
})

const redirectTarget = computed(() => {
  const r = route.query.redirect
  if (mode.value === 'sponsor' && selectedSchool.value?.id) {
    return { name: 'sponsor-students', query: { school: selectedSchool.value.id, school_name: selectedSchool.value.name } }
  }
  return typeof r === 'string' && r.startsWith('/') ? r : '/dashboard'
})

function startResendCooldown(seconds) {
  resendCooldown.value = seconds
  if (cooldownTimer) clearInterval(cooldownTimer)
  cooldownTimer = setInterval(() => {
    if (resendCooldown.value <= 1) {
      resendCooldown.value = 0
      clearInterval(cooldownTimer)
      cooldownTimer = null
    } else {
      resendCooldown.value -= 1
    }
  }, 1000)
}

onBeforeUnmount(() => {
  if (cooldownTimer) clearInterval(cooldownTimer)
})

function switchMode(nextMode) {
  mode.value = nextMode
  errorMessage.value = ''
  infoMessage.value = ''
}

async function handleRequestOtp() {
  errorMessage.value = ''
  infoMessage.value = ''
  const email = sponsorEmail.value.trim()
  if (!email) {
    errorMessage.value = 'Please enter your email address.'
    return
  }

  loading.value = true
  try {
    const result = await auth.requestOtp(email)
    if (result?.sent !== true || result.channel !== 'email') {
      throw new Error('Could not send verification code.')
    }
    sponsorStep.value = 'otp'
    otpCode.value = ''
    infoMessage.value = `We sent a 6-digit verification code to ${email}.`
    if (Number.isFinite(result.expires_in) && result.expires_in > 0) {
      infoMessage.value += ` The code expires in ${result.expires_in} seconds.`
    }
    startResendCooldown(
      Number.isFinite(result.resend_after) && result.resend_after >= 0
        ? Math.ceil(result.resend_after)
        : 60,
    )
  } catch (err) {
    errorMessage.value = err.message || 'Could not send verification code.'
  } finally {
    loading.value = false
  }
}

async function handleResendOtp() {
  if (resendCooldown.value > 0 || loading.value) return
  await handleRequestOtp()
}

async function handleVerifyOtp() {
  errorMessage.value = ''
  infoMessage.value = ''
  if (otpCode.value.trim().length !== 6) {
    errorMessage.value = 'Enter the full 6-digit code from your email.'
    return
  }

  loading.value = true
  try {
    const { profileComplete } = await auth.verifyOtp(sponsorEmail.value, otpCode.value)
    if (!profileComplete) {
      sponsorStep.value = 'profile'
      infoMessage.value = 'Almost done — add your name as it should appear on official receipts.'
      return
    }
    await router.push(redirectTarget.value)
  } catch (err) {
    errorMessage.value = err.message || 'Could not verify that code.'
  } finally {
    loading.value = false
  }
}

async function handleCompleteProfile() {
  errorMessage.value = ''
  const cleanName = fullName.value.trim()
  if (cleanName.length < 2) {
    errorMessage.value = 'Please enter your full name (at least 2 characters).'
    return
  }

  loading.value = true
  try {
    const payload = { full_name: cleanName }
    if (phone.value.trim()) payload.phone = phone.value.trim()
    if (country.value.trim()) payload.country = country.value.trim()
    await auth.completeProfile(payload)
    await router.push(redirectTarget.value)
  } catch (err) {
    errorMessage.value = err.message || 'Could not save your profile.'
  } finally {
    loading.value = false
  }
}

async function handleAdminLogin() {
  errorMessage.value = ''
  infoMessage.value = ''
  if (!adminEmail.value.trim() || !adminPassword.value) {
    errorMessage.value = 'Enter both your email and password.'
    return
  }

  loading.value = true
  try {
    const result = await auth.adminLogin(adminEmail.value, adminPassword.value)
    if (result.requiresTotp) {
      totpLoginToken.value = result.loginToken
      totpCode.value = ''
      adminStep.value = 'totp'
      infoMessage.value = 'Enter the 6-digit code from your authenticator app.'
      return
    }
    await router.push(redirectTarget.value)
  } catch (err) {
    errorMessage.value = err.message || 'Sign-in failed. Please check your credentials.'
  } finally {
    loading.value = false
  }
}

async function handleAdminVerifyTotp() {
  errorMessage.value = ''
  if (totpCode.value.trim().length !== 6) {
    errorMessage.value = 'Enter the 6-digit code from your authenticator app.'
    return
  }

  loading.value = true
  try {
    await auth.adminVerifyTotp(totpLoginToken.value, totpCode.value)
    await router.push(redirectTarget.value)
  } catch (err) {
    errorMessage.value = err.message || 'Authenticator verification failed.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-canvas flex flex-col">
    <!-- Top minimal bar -->
    <header class="w-full max-w-6xl mx-auto px-5 sm:px-8 pt-6 flex items-center justify-between">
      <RouterLink to="/" class="inline-flex items-center gap-2 text-sm font-medium text-ink-500 hover:text-ink-900 transition-colors">
        <ArrowLeft class="w-4 h-4" />
        Back to overview
      </RouterLink>
      <BrandMark size="sm" />
    </header>

    <!-- Main Centered Split Card -->
    <main class="flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
      <div class="w-full max-w-5xl grid lg:grid-cols-12 gap-6 items-stretch">
        <!-- Left Calm Context Column -->
        <section class="hidden lg:flex lg:col-span-5 flex-col justify-between calm-card p-8 bg-gradient-to-br from-white via-white to-sage-50/70">
          <div>
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mint-50 border border-mint-100 text-xs font-semibold text-mint-700">
              <Sparkles class="w-3.5 h-3.5" />
              Calm School Fee Management
            </span>
            <h1 class="mt-5 font-display text-2xl font-bold text-ink-900 leading-snug">
              Every student ledger, fee quote, and receipt in one quiet workspace.
            </h1>
            <p class="mt-3 text-sm text-ink-500 leading-relaxed">
              Sign in with your email OTP as a parent or sponsor, or use your school console credentials to manage student balances, fee structures, and payouts.
            </p>
          </div>

          <div class="space-y-3 mt-8">
            <div class="rounded-xl border border-line bg-surface-soft p-4">
              <div class="flex items-start gap-3">
                <div class="w-8 h-8 rounded-lg bg-mint-500/12 text-mint-600 flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldCheck class="w-4 h-4" />
                </div>
                <div>
                  <p class="text-sm font-semibold text-ink-900">Passwordless Email OTP</p>
                  <p class="text-xs text-ink-500 mt-0.5">
                    Sponsors receive a 6-digit single-use code valid for 5 minutes — no password to remember.
                  </p>
                </div>
              </div>
            </div>

            <div class="rounded-xl bg-sage-100/80 px-4 py-3 flex items-center justify-between text-xs font-medium text-sage-800">
              <span>Verified schools &amp; instant receipts</span>
              <span class="font-display font-bold">Ngemi v1</span>
            </div>
          </div>
        </section>

        <!-- Right Auth Card -->
        <section class="lg:col-span-7 calm-card p-6 sm:p-9 flex flex-col justify-center">
          <!-- Mode Switcher -->
          <div class="inline-grid grid-cols-2 p-1 rounded-xl bg-surface-soft border border-line mb-7">
            <button
              type="button"
              class="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer"
              :class="
                mode === 'sponsor'
                  ? 'bg-mint-500 text-white shadow-xs'
                  : 'text-ink-500 hover:text-ink-900'
              "
              @click="switchMode('sponsor')"
            >
              <Mail class="w-4 h-4" />
              Sponsor / Parent (OTP)
            </button>
            <button
              type="button"
              class="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer"
              :class="
                mode === 'admin'
                  ? 'bg-mint-500 text-white shadow-xs'
                  : 'text-ink-500 hover:text-ink-900'
              "
              @click="switchMode('admin')"
            >
              <Building2 class="w-4 h-4" />
              School &amp; Staff Console
            </button>
          </div>

          <!-- Selected School Pill (if navigated from School Directory) -->
          <div
            v-if="selectedSchool && mode === 'sponsor'"
            class="mb-5 rounded-xl border border-sage-100 bg-sage-50 px-4 py-2.5 flex items-center justify-between gap-2 text-xs"
          >
            <span class="text-sage-800">
              Selected school: <strong class="font-semibold">{{ selectedSchool.name }}</strong>
              <span v-if="selectedSchool.id" class="font-mono text-ink-500 ml-1">({{ selectedSchool.id }})</span>
            </span>
          </div>

          <!-- Feedback Banners -->
          <div
            v-if="errorMessage"
            role="alert"
            class="mb-5 rounded-xl border border-rose-200 bg-rose-50/80 px-4 py-3 text-sm text-rose-800"
          >
            {{ errorMessage }}
          </div>
          <div
            v-if="infoMessage"
            class="mb-5 rounded-xl border border-mint-200 bg-mint-50 px-4 py-3 text-sm text-sage-800 flex items-start gap-2.5"
          >
            <CheckCircle2 class="w-4 h-4 text-mint-600 shrink-0 mt-0.5" />
            <span>{{ infoMessage }}</span>
          </div>

          <!-- SPONSOR OTP FLOW -->
          <template v-if="mode === 'sponsor'">
            <!-- Step 1: Email -->
            <form v-if="sponsorStep === 'email'" class="space-y-5" @submit.prevent="handleRequestOtp">
              <div>
                <h2 class="font-display text-2xl font-bold text-ink-900">Sign in with your email</h2>
                <p class="mt-1.5 text-sm text-ink-500">
                  Enter your email address and we’ll send a 6-digit verification code. New sponsors are registered automatically.
                </p>
              </div>

              <div>
                <label for="sponsor-email" class="block text-xs font-semibold uppercase tracking-wider text-ink-500 mb-2">
                  Email address
                </label>
                <div class="relative">
                  <Mail class="w-4 h-4 text-ink-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="sponsor-email"
                    v-model="sponsorEmail"
                    type="email"
                    required
                    autocomplete="email"
                    placeholder="parent@example.com"
                    class="w-full pl-10 pr-4 py-3 rounded-xl border border-line-strong bg-surface-soft text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none focus:bg-white focus:border-mint-500 focus:ring-3 focus:ring-mint-500/15 transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                :disabled="loading"
                class="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-mint-500 hover:bg-mint-600 text-white font-semibold text-sm shadow-xs transition-all disabled:opacity-60 cursor-pointer"
              >
                <span>{{ loading ? 'Sending verification code…' : 'Send verification code' }}</span>
                <ArrowRight v-if="!loading" class="w-4 h-4" />
              </button>
            </form>

            <!-- Step 2: Verify 6-digit OTP -->
            <form v-else-if="sponsorStep === 'otp'" class="space-y-5" @submit.prevent="handleVerifyOtp">
              <div class="flex items-start justify-between gap-4">
                <div>
                  <h2 class="font-display text-2xl font-bold text-ink-900">Check your inbox</h2>
                  <p class="mt-1.5 text-sm text-ink-500">
                    Enter the 6-digit code sent to <strong class="text-ink-900">{{ sponsorEmail }}</strong>.
                  </p>
                </div>
                <button
                  type="button"
                  class="text-xs font-semibold text-mint-600 hover:text-mint-700 shrink-0 cursor-pointer"
                  @click="sponsorStep = 'email'; errorMessage = ''; infoMessage = ''"
                >
                  Change email
                </button>
              </div>

              <div>
                <label class="block text-xs font-semibold uppercase tracking-wider text-ink-500 mb-2.5">
                  6-digit verification code
                </label>
                <OtpInput v-model="otpCode" :disabled="loading" @complete="handleVerifyOtp" />
              </div>

              <button
                type="submit"
                :disabled="loading || otpCode.length !== 6"
                class="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-mint-500 hover:bg-mint-600 text-white font-semibold text-sm shadow-xs transition-all disabled:opacity-60 cursor-pointer"
              >
                <KeyRound class="w-4 h-4" />
                <span>{{ loading ? 'Verifying code…' : 'Verify & continue' }}</span>
              </button>

              <div class="flex items-center justify-between text-xs text-ink-500 pt-1">
                <span>Code expires after 5 minutes.</span>
                <button
                  type="button"
                  :disabled="resendCooldown > 0 || loading"
                  class="font-semibold text-mint-600 hover:text-mint-700 disabled:text-ink-400 cursor-pointer disabled:cursor-not-allowed"
                  @click="handleResendOtp"
                >
                  {{ resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend code' }}
                </button>
              </div>
            </form>

            <!-- Step 3: Profile Completion (if profile_complete is false) -->
            <form v-else class="space-y-4" @submit.prevent="handleCompleteProfile">
              <div>
                <span class="inline-flex items-center gap-1.5 text-xs font-semibold text-mint-700 bg-mint-50 border border-mint-100 px-2.5 py-1 rounded-full">
                  <UserCheck class="w-3.5 h-3.5" />
                  First-time sponsor setup
                </span>
                <h2 class="mt-3 font-display text-2xl font-bold text-ink-900">Complete your profile</h2>
                <p class="mt-1 text-sm text-ink-500">
                  Add your full name so fee receipts and school records show who made the payment.
                </p>
              </div>

              <div>
                <label for="sponsor-name" class="block text-xs font-semibold uppercase tracking-wider text-ink-500 mb-1.5">
                  Full name <span class="text-rose-500">*</span>
                </label>
                <input
                  id="sponsor-name"
                  v-model="fullName"
                  type="text"
                  required
                  minlength="2"
                  maxlength="140"
                  placeholder="Daniel Mwangi"
                  class="w-full px-4 py-2.5 rounded-xl border border-line-strong bg-surface-soft text-sm text-ink-900 focus:outline-none focus:bg-white focus:border-mint-500 focus:ring-3 focus:ring-mint-500/15"
                />
              </div>

              <div class="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label for="sponsor-phone" class="block text-xs font-semibold uppercase tracking-wider text-ink-500 mb-1.5">
                    Mobile number (optional)
                  </label>
                  <input
                    id="sponsor-phone"
                    v-model="phone"
                    type="tel"
                    placeholder="0712345678"
                    class="w-full px-4 py-2.5 rounded-xl border border-line-strong bg-surface-soft text-sm text-ink-900 focus:outline-none focus:bg-white focus:border-mint-500 focus:ring-3 focus:ring-mint-500/15"
                  />
                </div>
                <div>
                  <label for="sponsor-country" class="block text-xs font-semibold uppercase tracking-wider text-ink-500 mb-1.5">
                    Country (optional)
                  </label>
                  <input
                    id="sponsor-country"
                    v-model="country"
                    type="text"
                    placeholder="Kenya"
                    class="w-full px-4 py-2.5 rounded-xl border border-line-strong bg-surface-soft text-sm text-ink-900 focus:outline-none focus:bg-white focus:border-mint-500 focus:ring-3 focus:ring-mint-500/15"
                  />
                </div>
              </div>

              <button
                type="submit"
                :disabled="loading"
                class="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-mint-500 hover:bg-mint-600 text-white font-semibold text-sm shadow-xs transition-all disabled:opacity-60 cursor-pointer"
              >
                <span>{{ loading ? 'Saving profile…' : 'Save & open dashboard' }}</span>
                <ArrowRight v-if="!loading" class="w-4 h-4" />
              </button>
            </form>
          </template>

          <!-- ADMIN / SCHOOL CONSOLE FLOW -->
          <template v-else>
            <form v-if="adminStep === 'credentials'" class="space-y-4" @submit.prevent="handleAdminLogin">
              <div>
                <h2 class="font-display text-2xl font-bold text-ink-900">School &amp; Staff Console</h2>
                <p class="mt-1 text-sm text-ink-500">
                  Sign in with your administrator or finance account to manage students, fee structures, and payouts.
                </p>
              </div>

              <div>
                <label for="admin-email" class="block text-xs font-semibold uppercase tracking-wider text-ink-500 mb-1.5">
                  Console email
                </label>
                <div class="relative">
                  <Mail class="w-4 h-4 text-ink-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-email"
                    v-model="adminEmail"
                    type="email"
                    required
                    autocomplete="username"
                    placeholder="bursar@school.ac.ke"
                    class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-line-strong bg-surface-soft text-sm text-ink-900 focus:outline-none focus:bg-white focus:border-mint-500 focus:ring-3 focus:ring-mint-500/15"
                  />
                </div>
              </div>

              <div>
                <label for="admin-password" class="block text-xs font-semibold uppercase tracking-wider text-ink-500 mb-1.5">
                  Password
                </label>
                <div class="relative">
                  <Lock class="w-4 h-4 text-ink-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-password"
                    v-model="adminPassword"
                    :type="showPassword ? 'text' : 'password'"
                    required
                    autocomplete="current-password"
                    placeholder="••••••••••••"
                    class="w-full pl-10 pr-11 py-2.5 rounded-xl border border-line-strong bg-surface-soft text-sm text-ink-900 focus:outline-none focus:bg-white focus:border-mint-500 focus:ring-3 focus:ring-mint-500/15"
                  />
                  <button
                    type="button"
                    class="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700 cursor-pointer"
                    :aria-label="showPassword ? 'Hide password' : 'Show password'"
                    @click="showPassword = !showPassword"
                  >
                    <EyeOff v-if="showPassword" class="w-4 h-4" />
                    <Eye v-else class="w-4 h-4" />
                  </button>
                </div>
              </div>

              <button
                type="submit"
                :disabled="loading"
                class="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-mint-500 hover:bg-mint-600 text-white font-semibold text-sm shadow-xs transition-all disabled:opacity-60 cursor-pointer"
              >
                <span>{{ loading ? 'Signing in…' : 'Sign in to console' }}</span>
                <ArrowRight v-if="!loading" class="w-4 h-4" />
              </button>
            </form>

            <!-- TOTP 2FA Verification -->
            <form v-else class="space-y-5" @submit.prevent="handleAdminVerifyTotp">
              <div class="flex items-start justify-between gap-4">
                <div>
                  <h2 class="font-display text-2xl font-bold text-ink-900">Two-factor verification</h2>
                  <p class="mt-1.5 text-sm text-ink-500">
                    Enter the 6-digit code from your authenticator app for <strong class="text-ink-900">{{ adminEmail }}</strong>.
                  </p>
                </div>
                <button
                  type="button"
                  class="text-xs font-semibold text-mint-600 hover:text-mint-700 shrink-0 cursor-pointer"
                  @click="adminStep = 'credentials'; errorMessage = ''; infoMessage = ''"
                >
                  Back
                </button>
              </div>

              <div>
                <label class="block text-xs font-semibold uppercase tracking-wider text-ink-500 mb-2.5">
                  Authenticator code
                </label>
                <OtpInput v-model="totpCode" :disabled="loading" @complete="handleAdminVerifyTotp" />
              </div>

              <button
                type="submit"
                :disabled="loading || totpCode.length !== 6"
                class="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-mint-500 hover:bg-mint-600 text-white font-semibold text-sm shadow-xs transition-all disabled:opacity-60 cursor-pointer"
              >
                <ShieldCheck class="w-4 h-4" />
                <span>{{ loading ? 'Verifying…' : 'Verify & open console' }}</span>
              </button>
            </form>
          </template>
        </section>
      </div>
    </main>
  </div>
</template>
