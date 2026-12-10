import { NGEMI_ENDPOINTS } from './endpoints'

export const API_BASE = (import.meta.env.VITE_NGEMI_API_BASE_URL || '').replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'UNKNOWN_ERROR', details = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

const ERROR_MESSAGES = {
  INVALID_OTP: 'That code is incorrect or has expired. Please check your email and try again.',
  ACCOUNT_NOT_ELIGIBLE: 'This email is not eligible for sponsor sign-in. Try the School & Staff Console tab.',
  VALIDATION_ERROR: 'Please check the information entered and try again.',
  RATE_LIMITED: 'Too many attempts right now. Please wait a moment before trying again.',
  OTP_CHANNEL_UNAVAILABLE: 'The email verification service is temporarily unavailable. Please try again shortly.',
  INVALID_CREDENTIALS: 'Incorrect email or password. Please verify your details.',
  ACCOUNT_LOCKED: 'This account has been temporarily locked due to too many failed attempts.',
  LOGIN_EXPIRED: 'Your verification session expired. Please sign in again.',
  INVALID_TOKEN: 'Your session has expired. Please sign in again.',
  SPONSOR_REQUIRED: 'Sponsor access is required for this action.',
  CONSOLE_ACCESS_REQUIRED: 'School or staff console access is required.',
  STAFF_REQUIRED: 'Ngemi staff access is required for this action.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  KYC_REQUIRED: 'KYC approval is required before initiating payments.',
  PROFILE_INCOMPLETE: 'Please complete your sponsor profile before making a payment.',
  SCHOOL_NOT_VERIFIED: 'This school is not yet verified to accept payments.',
  SCHOOL_NOT_FOUND: 'The requested school could not be found.',
  STUDENT_NOT_FOUND: 'No student matched that school and admission number.',
  QUOTE_EXPIRED: 'That payment quote expired. Request a fresh quote to continue.',
  QUOTE_ALREADY_USED: 'That payment quote has already been used.',
  DUPLICATE_RECORD: 'A matching record already exists.',
}

let tokenHooks = {
  getAccessToken: () => null,
  refreshSession: async () => null,
  onUnauthorized: () => {},
}

export function registerApiAuthHooks(hooks) {
  tokenHooks = { ...tokenHooks, ...hooks }
}

function extractError(json, status) {
  const errObj = json?.error || json?.message?.error
  const code = errObj?.code || json?.exc_type || `HTTP_${status}`
  const rawMessage =
    errObj?.message ||
    (typeof json?.message === 'string' ? json.message : null) ||
    json?.exception ||
    `Request failed (HTTP ${status})`

  const friendlyMessage = ERROR_MESSAGES[code] || rawMessage
  return new ApiError(friendlyMessage, { status, code, details: errObj || json })
}

async function executeFetch(endpoint, { method, data = null, token = null, publicEndpoint = false, signal } = {}) {
  const headers = { Accept: 'application/json' }
  if (endpoint === 'auth.request_otp' || endpoint === 'schools.search_schools') {
    headers['X-Frappe-CSRF-Token'] = 'null'
  }
  if (!publicEndpoint && token) {
    headers.Authorization = `Bearer ${token}`
  }

  let url = `${API_BASE}/api/method/ngemi.api.v1.${endpoint}`
  const options = { method, headers, signal }

  if (method === 'GET') {
    if (data && typeof data === 'object') {
      const params = new URLSearchParams()
      Object.entries(data).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') {
          params.append(k, String(v))
        }
      })
      if (params.size > 0) {
        url += `?${params.toString()}`
      }
    }
  } else {
    headers['Content-Type'] = 'application/json'
    options.body = JSON.stringify(data || {})
  }

  const response = await fetch(url, options)
  const contentType = response.headers.get('content-type') || ''
  const json = contentType.includes('json') ? await response.json() : null

  if (!response.ok || json?.error || json?.exc_type || json?.exception) {
    throw extractError(json, response.status)
  }

  if (json !== null) {
    return json.message !== undefined ? json.message : json
  }

  if (response.status === 204) return null
  if (contentType.includes('text/html')) {
    throw new ApiError('API returned HTML instead of JSON. Check the proxy or API base URL.', {
      status: response.status,
      code: 'BAD_GATEWAY',
    })
  }
  return response.blob()
}

/**
 * Execute an Ngemi API v1 method, resolving GET vs POST and auth scope
 * directly from the collection registry in NGEMI_ENDPOINTS.
 */
export async function apiRequest(endpoint, options = {}) {
  const spec = NGEMI_ENDPOINTS[endpoint]
  if (!spec) {
    throw new Error(`Unknown Ngemi API endpoint: ${endpoint}`)
  }

  const method = spec.method
  const publicEndpoint = spec.auth === 'public'
  const { retryOnAuthError = true, data = null, signal } = options
  const activeToken = publicEndpoint ? null : options.token || tokenHooks.getAccessToken()

  try {
    return await executeFetch(endpoint, { method, data, token: activeToken, publicEndpoint, signal })
  } catch (err) {
    if (
      !publicEndpoint &&
      retryOnAuthError &&
      err instanceof ApiError &&
      (err.status === 401 || err.code === 'INVALID_TOKEN')
    ) {
      const nextToken = await tokenHooks.refreshSession()
      if (nextToken) {
        return await executeFetch(endpoint, { method, data, token: nextToken, publicEndpoint, signal })
      }
      tokenHooks.onUnauthorized()
    }
    throw err
  }
}

export const authApi = {
  // POST public
  requestOtp(identifier) {
    return apiRequest('auth.request_otp', { data: { identifier } })
  },
  // POST public
  verifyOtp(identifier, code) {
    return apiRequest('auth.verify_otp', { data: { identifier, code } })
  },
  // POST public
  refreshSponsorToken(refresh_token) {
    return apiRequest('auth.refresh_token', { data: { refresh_token } })
  },
  // POST bearer
  logoutSponsor(token) {
    return apiRequest('auth.logout', { data: {}, token, retryOnAuthError: false })
  },

  // POST public
  adminLogin(email, password) {
    return apiRequest('admin_auth.login', { data: { email, password } })
  },
  // POST public
  adminVerifyLogin(login_token, code) {
    return apiRequest('admin_auth.verify_login', { data: { login_token, code } })
  },
  // POST public
  refreshAdminToken(refresh_token) {
    return apiRequest('admin_auth.refresh_token', { data: { refresh_token } })
  },
  // POST bearer
  logoutAdmin(token) {
    return apiRequest('admin_auth.logout', { data: {}, token, retryOnAuthError: false })
  },
}

export const publicApi = {
  // GET public
  searchSchools(query, page = 1, page_size = 20, signal = undefined) {
    return apiRequest('schools.search_schools', { data: { query, page, page_size }, signal })
  },
}

export const sponsorApi = {
  // GET bearer
  getMe() {
    return apiRequest('sponsors.get_me')
  },
  // POST bearer
  updateProfile(payload) {
    return apiRequest('sponsors.update_profile', { data: payload })
  },
  // GET bearer
  lookupStudent(school, admission_number) {
    return apiRequest('lookup.lookup_student', { data: { school, admission_number } })
  },
  // POST bearer
  linkStudent(school, admission_number) {
    return apiRequest('sponsors.link_student', { data: { school, admission_number } })
  },
  // GET bearer
  listMyStudents(page = 1, page_size = 20) {
    return apiRequest('sponsors.list_my_students', { data: { page, page_size } })
  },
  // POST bearer
  unlinkStudent(school, admission_number) {
    return apiRequest('sponsors.unlink_student', { data: { school, admission_number } })
  },
  // GET bearer
  getNotificationPreferences() {
    return apiRequest('sponsors.get_notification_preferences')
  },
  // POST bearer
  updateNotificationPreferences(payload) {
    return apiRequest('sponsors.update_notification_preferences', { data: payload })
  },
  // GET bearer
  getStudentJournal(school, admission_number, page = 1, page_size = 20) {
    return apiRequest('sponsors.get_student_journal', {
      data: { school, admission_number, page, page_size },
    })
  },
  // POST bearer
  requestKycReview() {
    return apiRequest('sponsors.request_kyc_review', { data: {} })
  },
}

export const paymentsApi = {
  // POST bearer
  getPaymentQuote(payload) {
    return apiRequest('payments.get_payment_quote', { data: payload })
  },
  // POST bearer
  initiatePayment(payload) {
    return apiRequest('payments.initiate_payment', { data: payload })
  },
  // GET bearer
  getPaymentStatus(transaction_id) {
    return apiRequest('payments.get_payment_status', { data: { transaction_id } })
  },
  // GET bearer
  listPayments(params = {}) {
    return apiRequest('payments.list_payments', { data: params })
  },
}

export const receiptsApi = {
  // GET bearer
  listReceipts(params = {}) {
    return apiRequest('receipts.list_receipts', { data: params })
  },
  // GET bearer
  downloadReceipt(receipt_id) {
    return apiRequest('receipts.download_receipt', { data: { receipt_id } })
  },
}

export const adminApi = {
  // GET bearer
  getMe() {
    return apiRequest('admin_auth.get_me')
  },
  // GET bearer
  getNotificationPreferences() {
    return apiRequest('admin_auth.get_notification_preferences')
  },
  // POST bearer
  updateNotificationPreferences(payload) {
    return apiRequest('admin_auth.update_notification_preferences', { data: payload })
  },
}
