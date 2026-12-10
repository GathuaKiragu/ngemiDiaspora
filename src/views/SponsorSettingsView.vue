<script setup>
import { onMounted, ref } from 'vue'
import { sponsorApi } from '@/services/api'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const profile = ref(null)
const preferences = ref(null)
const busy = ref('')
const error = ref('')
const status = ref('')
const inputClass = 'w-full rounded-xl border border-line bg-white px-3 py-2'
const buttonClass = 'rounded-xl border border-line px-3 py-2 text-sm font-semibold disabled:opacity-50'

async function run(action, task) {
  if (busy.value) return
  busy.value = action
  error.value = ''
  status.value = ''
  try {
    await task()
  } catch (err) {
    error.value = err.message || 'Something went wrong. Please try again.'
  } finally {
    busy.value = ''
  }
}

function setProfile(result) {
  profile.value = {
    full_name: result.full_name || '',
    phone: result.phone || '',
    country: result.country || '',
  }
}

function loadSettings() {
  return run('load', async () => {
    const [account, notifications] = await Promise.allSettled([
      auth.fetchCurrentUser(),
      sponsorApi.getNotificationPreferences(),
    ])
    if (account.status === 'fulfilled' && account.value) setProfile(account.value)
    if (notifications.status === 'fulfilled') preferences.value = notifications.value
    if (account.status === 'rejected') throw account.reason
    if (notifications.status === 'rejected') throw notifications.reason
  })
}

function saveProfile() {
  const fullName = profile.value.full_name.trim()
  if (fullName.length < 2) {
    error.value = 'Enter at least two characters for your full name.'
    return
  }
  return run('profile', async () => {
    setProfile(await auth.completeProfile({
      full_name: fullName,
      phone: profile.value.phone.trim(),
      country: profile.value.country.trim() || null,
    }))
    status.value = 'Profile saved.'
  })
}

function savePreferences() {
  return run('preferences', async () => {
    preferences.value = await sponsorApi.updateNotificationPreferences({ ...preferences.value })
    status.value = 'Notification preferences saved.'
  })
}

function requestReview() {
  return run('review', async () => {
    await auth.requestKycReview()
    status.value = 'KYC review request submitted.'
  })
}

onMounted(loadSettings)
</script>

<template>
  <div class="space-y-5">
    <h1 class="text-2xl font-semibold">Profile &amp; Notifications</h1>
    <p v-if="busy === 'load'" role="status">Loading settings…</p>
    <div v-if="error" role="alert" class="rounded-xl bg-red-50 p-3 text-sm text-red-800">
      {{ error }}
      <button v-if="!profile || !preferences" class="ml-2 underline" :disabled="!!busy" @click="loadSettings">Retry loading</button>
    </div>
    <p v-if="status" role="status" class="rounded-xl bg-mint-50 p-3 text-sm">{{ status }}</p>

    <section v-if="profile" class="calm-card space-y-4 p-5">
      <h2 class="text-lg font-semibold">Sponsor profile</h2>
      <p class="text-sm">Sign-in email <strong>{{ auth.user?.email }}</strong></p>
      <form class="grid max-w-lg gap-3" @submit.prevent="saveProfile">
        <fieldset class="grid gap-3" :disabled="!!busy">
          <label class="grid gap-1 text-sm font-medium">
            Full name for receipts
            <input v-model="profile.full_name" :class="inputClass" autocomplete="name" required minlength="2" maxlength="140" />
          </label>
          <label class="grid gap-1 text-sm font-medium">
            Mobile number
            <input v-model="profile.phone" :class="inputClass" type="tel" autocomplete="tel" />
          </label>
          <label class="grid gap-1 text-sm font-medium">
            Country
            <input v-model="profile.country" :class="inputClass" autocomplete="country-name" />
          </label>
          <button :class="buttonClass + ' justify-self-start'">{{ busy === 'profile' ? 'Saving…' : 'Save profile' }}</button>
        </fieldset>
      </form>
    </section>

    <section v-if="profile" class="calm-card space-y-3 p-5">
      <h2 class="text-lg font-semibold">Identity verification</h2>
      <p class="text-sm">KYC status <strong>{{ auth.user?.kyc_status }}</strong></p>
      <button v-if="auth.user && auth.user.kyc_status?.toLowerCase() !== 'verified'"
        :class="buttonClass" :disabled="!!busy" @click="requestReview">
        {{ busy === 'review' ? 'Submitting…' : 'Request KYC review' }}
      </button>
    </section>

    <section id="notifications" class="scroll-mt-24">
      <div v-if="preferences" class="calm-card space-y-4 p-5">
        <h2 class="text-lg font-semibold">Notifications</h2>
        <form @submit.prevent="savePreferences">
          <fieldset class="space-y-3" :disabled="!!busy">
            <label class="flex items-center gap-2 text-sm">
              <input v-model="preferences.email_notifications" type="checkbox" />
              Email receipts and payment updates
            </label>
            <label class="flex items-center gap-2 text-sm">
              <input v-model="preferences.sms_notifications" type="checkbox" />
              SMS payment updates when SMS becomes available
            </label>
            <button :class="buttonClass">{{ busy === 'preferences' ? 'Saving…' : 'Save preferences' }}</button>
          </fieldset>
        </form>
      </div>
    </section>
  </div>
</template>
