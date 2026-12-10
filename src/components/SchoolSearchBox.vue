<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Search,
  X,
} from 'lucide-vue-next'
import { publicApi } from '@/services/api'

const props = defineProps({
  picker: Boolean,
  quickTerms: {
    type: Array,
    default: () => ['Greenhill', 'Nairobi', 'Karen'],
  },
  pageSize: {
    type: Number,
    default: 20,
  },
})

const emit = defineEmits(['select'])
const router = useRouter()

const query = ref('')
const items = ref([])
const total = ref(0)
const loading = ref(false)
const errorMessage = ref('')
const hasSearched = ref(false)
const activeIndex = ref(-1)

let debounceTimer = null
let activeController = null

const trimmedQuery = computed(() => query.value.trim())

const showTooShortHint = computed(
  () => trimmedQuery.value.length === 1 && !loading.value,
)

function cancelPending() {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
    debounceTimer = null
  }
  if (activeController) {
    activeController.abort()
    activeController = null
  }
}

onBeforeUnmount(cancelPending)

async function executeSearch(term) {
  const clean = term.trim()
  if (clean.length < 2) {
    items.value = []
    total.value = 0
    hasSearched.value = false
    errorMessage.value = ''
    loading.value = false
    return
  }

  if (activeController) {
    activeController.abort()
  }
  activeController = new AbortController()
  const controller = activeController

  loading.value = true
  errorMessage.value = ''

  try {
    const res = await publicApi.searchSchools(clean, 1, props.pageSize, controller.signal)
    // Only apply if this controller wasn't superseded
    if (controller.signal.aborted) return
    items.value = Array.isArray(res?.items) ? res.items : []
    total.value = typeof res?.total === 'number' ? res.total : items.value.length
    hasSearched.value = true
    activeIndex.value = items.value.length > 0 ? 0 : -1
  } catch (err) {
    if (err?.name === 'AbortError' || controller.signal.aborted) return
    errorMessage.value = err?.message || 'Unable to reach the school directory right now.'
    items.value = []
    total.value = 0
    hasSearched.value = true
  } finally {
    if (activeController === controller) {
      loading.value = false
      activeController = null
    }
  }
}

watch(query, (nextVal) => {
  const clean = nextVal.trim()
  errorMessage.value = ''

  if (debounceTimer) {
    clearTimeout(debounceTimer)
    debounceTimer = null
  }

  if (clean.length < 2) {
    if (activeController) {
      activeController.abort()
      activeController = null
    }
    loading.value = false
    items.value = []
    total.value = 0
    hasSearched.value = false
    activeIndex.value = -1
    return
  }

  loading.value = true
  debounceTimer = setTimeout(() => {
    executeSearch(clean)
  }, 240)
})

function triggerImmediate(term) {
  if (typeof term === 'string') {
    query.value = term
  }
  if (debounceTimer) {
    clearTimeout(debounceTimer)
    debounceTimer = null
  }
  if (trimmedQuery.value.length >= 2) {
    executeSearch(trimmedQuery.value)
  }
}

function clearSearch() {
  cancelPending()
  query.value = ''
  items.value = []
  total.value = 0
  hasSearched.value = false
  errorMessage.value = ''
  activeIndex.value = -1
}

function selectSchool(school) {
  emit('select', school)
  if (!props.picker && school.accepts_payments) {
    router.push({
      path: '/login',
      query: {
        school: school.id,
        school_name: school.name,
      },
    })
  }
}

function handleKeydown(event) {
  if (!items.value.length) return
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    activeIndex.value = (activeIndex.value + 1) % items.value.length
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    activeIndex.value = (activeIndex.value - 1 + items.value.length) % items.value.length
  } else if (event.key === 'Enter' && activeIndex.value >= 0) {
    const selected = items.value[activeIndex.value]
    if (selected && (props.picker || selected.accepts_payments)) {
      event.preventDefault()
      selectSchool(selected)
    }
  } else if (event.key === 'Escape') {
    clearSearch()
  }
}

/**
 * Split text into non-highlighted and highlighted parts for clean, XSS-safe rendering.
 */
function splitHighlight(text) {
  const source = String(text || '')
  const needle = trimmedQuery.value
  if (!needle || needle.length < 2) {
    return [{ text: source, match: false }]
  }
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const regex = new RegExp(`(${escaped})`, 'gi')
  return source
    .split(regex)
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      match: part.toLowerCase() === needle.toLowerCase(),
    }))
}
</script>

<template>
  <div class="w-full">
    <!-- Live Type-Ahead Search Input -->
    <form class="relative" @submit.prevent="triggerImmediate()">
      <div class="relative flex items-center">
        <Search class="w-4 h-4 text-ink-400 absolute left-4 pointer-events-none" />
        <input
          v-model="query"
          type="text"
          role="combobox"
          aria-expanded="hasSearched"
          aria-autocomplete="list"
          placeholder="Start typing a school name or town (e.g. Greenhill, Karen)…"
          class="w-full pl-11 pr-20 py-3.5 rounded-xl border border-line-strong bg-surface-soft text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none focus:bg-white focus:border-mint-500 focus:ring-3 focus:ring-mint-500/15 transition-all"
          @keydown="handleKeydown"
        />

        <!-- Right Status / Clear Controls -->
        <div class="absolute right-3 flex items-center gap-1.5">
          <Loader2
            v-if="loading"
            class="w-4 h-4 text-mint-600 animate-spin"
            aria-label="Searching schools"
          />
          <button
            v-if="query.length > 0"
            type="button"
            aria-label="Clear search"
            class="p-1 rounded-lg text-ink-400 hover:text-ink-900 hover:bg-canvas transition-colors cursor-pointer"
            @click="clearSearch"
          >
            <X class="w-4 h-4" />
          </button>
        </div>
      </div>
    </form>

    <!-- Quick Suggestions / Typing Micro-Hint -->
    <div class="mt-3 flex flex-wrap items-center justify-between gap-2 min-h-[26px]">
      <div class="flex flex-wrap items-center gap-1.5">
        <span class="text-xs text-ink-400 mr-1">Try:</span>
        <button
          v-for="term in quickTerms"
          :key="term"
          type="button"
          class="px-2.5 py-1 rounded-lg border text-xs font-medium transition-colors cursor-pointer"
          :class="
            trimmedQuery.toLowerCase() === term.toLowerCase()
              ? 'bg-mint-50 border-mint-200 text-mint-700'
              : 'bg-surface-soft hover:bg-mint-50 border-line text-ink-700 hover:text-mint-700'
          "
          @click="triggerImmediate(term)"
        >
          {{ term }}
        </button>
      </div>

      <span v-if="showTooShortHint" class="text-xs text-ink-400">
        Type 1 more character to search…
      </span>
      <span v-else-if="hasSearched && !loading && !errorMessage" class="text-xs text-ink-400 tabular-nums">
        {{ total }} {{ total === 1 ? 'school' : 'schools' }} found
      </span>
    </div>

    <!-- Error State -->
    <div
      v-if="errorMessage"
      role="alert"
      class="mt-3 rounded-xl border border-rose-200 bg-rose-50/80 px-4 py-3 text-xs font-medium text-rose-800"
    >
      {{ errorMessage }}
    </div>

    <!-- First-Load Shimmer Skeleton -->
    <div
      v-else-if="loading && !hasSearched"
      class="mt-3 rounded-xl border border-line bg-white divide-y divide-line overflow-hidden"
    >
      <div v-for="n in 2" :key="n" class="px-4 py-3.5 flex items-center justify-between gap-4 animate-pulse">
        <div class="space-y-2 flex-1">
          <div class="h-3.5 w-44 bg-canvas-deep rounded" />
          <div class="h-2.5 w-32 bg-canvas rounded" />
        </div>
        <div class="h-6 w-28 bg-canvas rounded-full" />
      </div>
    </div>

    <!-- Live Results List -->
    <div v-else-if="hasSearched" class="mt-3">
      <div
        v-if="items.length > 0"
        role="listbox"
        class="rounded-xl border border-line bg-white divide-y divide-line overflow-hidden shadow-[0_6px_24px_-12px_rgba(20,44,36,0.12)]"
      >
        <div
          v-for="(school, idx) in items"
          :key="school.id"
          role="option"
          :aria-selected="activeIndex === idx"
          class="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
          :class="[
            activeIndex === idx ? 'bg-mint-50/60' : 'hover:bg-surface-soft/80',
            picker || school.accepts_payments ? 'cursor-pointer' : '',
          ]"
          @mouseenter="activeIndex = idx"
          @click="selectSchool(school)"
        >
          <div class="flex items-start gap-3 min-w-0">
            <div
              class="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5"
              :class="
                school.accepts_payments
                  ? 'bg-mint-50 border-mint-100 text-mint-700'
                  : 'bg-surface-soft border-line text-ink-400'
              "
            >
              <Building2 class="w-4 h-4" />
            </div>

            <div class="min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <p class="text-sm font-semibold text-ink-900">
                  <template v-for="(seg, sIdx) in splitHighlight(school.name)" :key="sIdx">
                    <mark
                      v-if="seg.match"
                      class="bg-mint-100 text-ink-900 rounded px-0.5 font-semibold"
                    >{{ seg.text }}</mark>
                    <span v-else>{{ seg.text }}</span>
                  </template>
                </p>

                <span class="font-mono text-[11px] font-medium px-2 py-0.5 rounded-md bg-surface-soft border border-line text-ink-500">
                  {{ school.id }}
                </span>
              </div>

              <div class="mt-1 flex items-center gap-3 flex-wrap text-xs text-ink-500">
                <span class="inline-flex items-center gap-1">
                  <MapPin class="w-3.5 h-3.5 text-ink-400" />
                  <template v-for="(seg, lIdx) in splitHighlight(school.location)" :key="lIdx">
                    <mark
                      v-if="seg.match"
                      class="bg-mint-100 text-ink-900 rounded px-0.5"
                    >{{ seg.text }}</mark>
                    <span v-else>{{ seg.text }}</span>
                  </template>
                </span>
              </div>
            </div>
          </div>

          <div class="flex items-center gap-3 sm:justify-end shrink-0 pl-12 sm:pl-0">
            <span
              v-if="!picker"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold"
              :class="
                school.accepts_payments
                  ? 'bg-sage-100 text-sage-800'
                  : 'bg-amber-50 text-amber-800 border border-amber-200/70'
              "
            >
              <CheckCircle2 v-if="school.accepts_payments" class="w-3.5 h-3.5 text-mint-700" />
              <Clock v-else class="w-3.5 h-3.5 text-amber-600" />
              {{
                school.accepts_payments
                  ? `${school.verification_status || 'Verified'} · Ready`
                  : `${school.verification_status || 'Under Review'} · Not accepting payments`
              }}
            </span>

            <span
              v-if="picker || school.accepts_payments"
              class="inline-flex items-center gap-1 text-xs font-semibold text-mint-700"
            >
              {{ picker ? 'Select school' : 'Pay fees' }}
              <ArrowUpRight class="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div
        v-else
        class="rounded-xl border border-line bg-surface-soft px-4 py-4 flex items-center justify-between gap-4 text-sm text-ink-500"
      >
        <span>No participating schools matched “<strong class="text-ink-900">{{ trimmedQuery }}</strong>”.</span>
        <button
          type="button"
          class="text-xs font-semibold text-mint-700 hover:text-mint-600 cursor-pointer shrink-0"
          @click="clearSearch"
        >
          Reset
        </button>
      </div>
    </div>
  </div>
</template>
