import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import {
  adminApi,
  authApi,
  registerApiAuthHooks,
  sponsorApi,
} from '@/services/api'

const STORAGE_KEY = 'ngemi_session_v1'

function loadStoredSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  const stored = loadStoredSession()

  const roleType = ref(stored?.roleType || null) // 'sponsor' | 'admin'
  const accessToken = ref(stored?.accessToken || '')
  const refreshToken = ref(stored?.refreshToken || '')
  const user = ref(stored?.user || null)
  const needsProfileCompletion = ref(Boolean(stored?.needsProfileCompletion))
  const hydrated = ref(false)
  let refreshPromise = null

  const isAuthenticated = computed(() => Boolean(accessToken.value && roleType.value))

  const displayName = computed(() => {
    if (!user.value) return 'User'
    return (
      user.value.full_name ||
      user.value.name ||
      user.value.email ||
      user.value.identifier ||
      'User'
    )
  })

  const initials = computed(() => {
    const name = displayName.value.trim()
    if (!name) return 'NG'
    const parts = name.split(/\s+/).filter(Boolean)
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
  })

  function persist() {
    if (!accessToken.value || !roleType.value) {
      localStorage.removeItem(STORAGE_KEY)
      return
    }
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        roleType: roleType.value,
        accessToken: accessToken.value,
        refreshToken: refreshToken.value,
        user: user.value,
        needsProfileCompletion: needsProfileCompletion.value,
      }),
    )
  }

  function clearSession() {
    roleType.value = null
    accessToken.value = ''
    refreshToken.value = ''
    user.value = null
    needsProfileCompletion.value = false
    localStorage.removeItem(STORAGE_KEY)
  }

  async function refreshSession() {
    if (!refreshToken.value || !roleType.value) return null
    if (refreshPromise) return refreshPromise

    refreshPromise = (async () => {
      try {
        const res =
          roleType.value === 'admin'
            ? await authApi.refreshAdminToken(refreshToken.value)
            : await authApi.refreshSponsorToken(refreshToken.value)

        if (res?.access_token) {
          accessToken.value = res.access_token
          if (res.refresh_token) refreshToken.value = res.refresh_token
          persist()
          return accessToken.value
        }
        return null
      } catch {
        clearSession()
        return null
      } finally {
        refreshPromise = null
      }
    })()

    return refreshPromise
  }

  registerApiAuthHooks({
    getAccessToken: () => accessToken.value,
    refreshSession,
    onUnauthorized: clearSession,
  })

  async function hydrate() {
    if (hydrated.value) return
    hydrated.value = true
    if (!isAuthenticated.value) return
    try {
      await fetchCurrentUser()
    } catch {
      // Handled by apiRequest refresh hooks if session is invalid
    }
  }

  async function fetchCurrentUser() {
    if (!isAuthenticated.value) return null
    if (roleType.value === 'sponsor') {
      const me = await sponsorApi.getMe()
      user.value = me
      if (typeof me?.profile_complete === 'boolean') {
        needsProfileCompletion.value = !me.profile_complete
      }
      persist()
      return me
    }
    const me = await adminApi.getMe()
    user.value = me
    needsProfileCompletion.value = false
    persist()
    return me
  }

  // Sponsor OTP Auth Flow
  async function requestOtp(identifier) {
    return authApi.requestOtp(identifier.trim())
  }

  async function verifyOtp(identifier, code) {
    const res = await authApi.verifyOtp(identifier.trim(), code.trim())
    roleType.value = 'sponsor'
    accessToken.value = res.access_token || ''
    refreshToken.value = res.refresh_token || ''
    needsProfileCompletion.value = res.profile_complete === false
    user.value = res.sponsor || { email: identifier.trim(), ...res }
    persist()

    try {
      await fetchCurrentUser()
    } catch {
      // Keep basic verify_otp payload if get_me fails temporarily
    }

    return {
      profileComplete: !needsProfileCompletion.value,
      data: res,
    }
  }

  async function completeProfile(payload) {
    const updated = await sponsorApi.updateProfile(payload)
    return saveSponsorProfile(updated)
  }

  async function requestKycReview() {
    return saveSponsorProfile(await sponsorApi.requestKycReview())
  }

  function saveSponsorProfile(updated) {
    user.value = updated
    needsProfileCompletion.value = updated.profile_complete === false
    persist()
    return user.value
  }

  // School & Staff Console Auth Flow
  async function adminLogin(email, password) {
    const res = await authApi.adminLogin(email.trim(), password)
    if (res?.login_token) {
      return { requiresTotp: true, loginToken: res.login_token }
    }
    roleType.value = 'admin'
    accessToken.value = res.access_token || ''
    refreshToken.value = res.refresh_token || ''
    needsProfileCompletion.value = false
    user.value = { email: email.trim(), ...res }
    persist()
    try {
      await fetchCurrentUser()
    } catch {
      // Keep login payload if get_me is unavailable
    }
    return { requiresTotp: false, data: res }
  }

  async function adminVerifyTotp(loginToken, code) {
    const res = await authApi.adminVerifyLogin(loginToken, code.trim())
    roleType.value = 'admin'
    accessToken.value = res.access_token || ''
    refreshToken.value = res.refresh_token || ''
    needsProfileCompletion.value = false
    user.value = { ...res }
    persist()
    try {
      await fetchCurrentUser()
    } catch {
      // Ignore transient profile fetch error
    }
    return res
  }

  async function logout() {
    const token = accessToken.value
    const currentRole = roleType.value
    clearSession()
    if (!token) return
    try {
      if (currentRole === 'admin') {
        await authApi.logoutAdmin(token)
      } else {
        await authApi.logoutSponsor(token)
      }
    } catch {
      // Best-effort token revocation
    }
  }

  return {
    roleType,
    accessToken,
    refreshToken,
    user,
    needsProfileCompletion,
    isAuthenticated,
    displayName,
    initials,
    hydrate,
    fetchCurrentUser,
    requestOtp,
    verifyOtp,
    completeProfile,
    requestKycReview,
    adminLogin,
    adminVerifyTotp,
    logout,
    clearSession,
  }
})
