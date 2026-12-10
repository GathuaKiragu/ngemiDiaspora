<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: String,
    default: '',
  },
  length: {
    type: Number,
    default: 6,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue', 'complete'])

const digits = ref(Array.from({ length: props.length }, (_, i) => props.modelValue[i] || ''))
const inputs = ref([])

watch(
  () => props.modelValue,
  (val) => {
    const clean = (val || '').replace(/\D/g, '').slice(0, props.length)
    digits.value = Array.from({ length: props.length }, (_, i) => clean[i] || '')
  },
)

function emitChange() {
  const joined = digits.value.join('')
  emit('update:modelValue', joined)
  if (joined.length === props.length) {
    emit('complete', joined)
  }
}

function handleInput(index, event) {
  const raw = event.target.value.replace(/\D/g, '')
  if (!raw) {
    digits.value[index] = ''
    emitChange()
    return
  }

  if (raw.length > 1) {
    // Handle multi-char input / mobile autofill
    for (let i = 0; i < props.length - index && i < raw.length; i++) {
      digits.value[index + i] = raw[i]
    }
    const nextIdx = Math.min(index + raw.length, props.length - 1)
    inputs.value[nextIdx]?.focus()
    emitChange()
    return
  }

  digits.value[index] = raw
  emitChange()
  if (index < props.length - 1) {
    inputs.value[index + 1]?.focus()
  }
}

function handleKeydown(index, event) {
  if (event.key === 'Backspace' && !digits.value[index] && index > 0) {
    digits.value[index - 1] = ''
    emitChange()
    inputs.value[index - 1]?.focus()
  } else if (event.key === 'ArrowLeft' && index > 0) {
    inputs.value[index - 1]?.focus()
  } else if (event.key === 'ArrowRight' && index < props.length - 1) {
    inputs.value[index + 1]?.focus()
  }
}

function handlePaste(event) {
  event.preventDefault()
  const pasted = (event.clipboardData?.getData('text') || '')
    .replace(/\D/g, '')
    .slice(0, props.length)
  if (!pasted) return
  for (let i = 0; i < props.length; i++) {
    digits.value[i] = pasted[i] || ''
  }
  const focusIdx = Math.min(pasted.length, props.length - 1)
  inputs.value[focusIdx]?.focus()
  emitChange()
}
</script>

<template>
  <div class="grid grid-cols-6 gap-2 sm:gap-2.5" @paste="handlePaste">
    <input
      v-for="(_, index) in digits"
      :key="index"
      :ref="(el) => { if (el) inputs[index] = el }"
      :value="digits[index]"
      type="text"
      inputmode="numeric"
      maxlength="6"
      autocomplete="one-time-code"
      :disabled="disabled"
      :aria-label="`Digit ${index + 1}`"
      class="h-12 sm:h-13 w-full text-center font-display text-lg font-bold tabular-nums rounded-xl border border-line-strong bg-surface-soft text-ink-900 transition-all focus:outline-none focus:bg-white focus:border-mint-500 focus:ring-3 focus:ring-mint-500/15 disabled:opacity-50"
      @input="handleInput(index, $event)"
      @keydown="handleKeydown(index, $event)"
      @focus="$event.target.select()"
    />
  </div>
</template>
