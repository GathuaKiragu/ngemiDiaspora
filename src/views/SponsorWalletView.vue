<script setup>
import { onBeforeUnmount, ref } from 'vue'
import { CheckCircle2, CreditCard, LoaderCircle, Plus, Wallet } from 'lucide-vue-next'
import { formatWalletAmount as money, useWalletStore } from '@/stores/wallet'

const wallet = useWalletStore()
const dialog = ref(null)
const step = ref('amount')
const amount = ref('')
const error = ref('')
const pendingAmount = ref(0)
let processingTimer

const suggestedAmounts = [1000, 2500, 5000]
const date = new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Nairobi' })

function openTopUp() {
  amount.value = ''
  error.value = ''
  step.value = 'amount'
  dialog.value.showModal()
}

function reviewTopUp() {
  const entered = amount.value.trim()
  if (!/^\d+(\.\d{1,2})?$/.test(entered)) {
    error.value = 'Enter an amount in KES with up to two decimal places.'
    return
  }

  const [whole, fraction = ''] = entered.split('.')
  const minorUnits = Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
  if (!Number.isSafeInteger(minorUnits) || minorUnits <= 0 || !Number.isSafeInteger(wallet.balance + minorUnits)) {
    error.value = 'Enter a valid amount greater than zero.'
    return
  }

  pendingAmount.value = minorUnits
  step.value = 'review'
}

function simulatePayment() {
  if (step.value !== 'review') return
  step.value = 'processing'
  processingTimer = setTimeout(() => {
    wallet.addDemoTopUp(pendingAmount.value)
    step.value = 'success'
  }, 900)
}

function closeDialog() {
  if (step.value !== 'processing') dialog.value.close()
}

onBeforeUnmount(() => clearTimeout(processingTimer))
</script>

<template>
  <div class="mx-auto max-w-4xl space-y-5">
    <header>
      <h1 class="text-2xl font-semibold">Wallet</h1>
      <p class="mt-1 text-sm text-ink-500">Demo mode. Your simulated balance follows you across the sponsor dashboard.</p>
    </header>

    <section class="calm-card flex flex-wrap items-center justify-between gap-5 bg-mint-50 p-6" aria-labelledby="wallet-balance">
      <div>
        <div class="mb-4 inline-flex rounded-xl bg-white p-2.5 text-mint-700">
          <Wallet aria-hidden="true" class="size-5" />
        </div>
        <h2 id="wallet-balance" class="text-sm font-medium text-ink-500">Available demo balance</h2>
        <p class="mt-1 text-3xl font-semibold tabular-nums">{{ money(wallet.balance) }}</p>
      </div>
      <button type="button" class="inline-flex items-center gap-2 rounded-xl bg-mint-700 px-4 py-3 text-sm font-semibold text-white hover:bg-mint-800" @click="openTopUp">
        <Plus aria-hidden="true" class="size-4" />
        Top up by card
      </button>
    </section>

    <section class="calm-card p-5" aria-labelledby="wallet-activity">
      <h2 id="wallet-activity" class="text-lg font-semibold">Wallet activity</h2>
      <p v-if="!wallet.activity.length" class="mt-3 text-sm text-ink-500">Your demo top-ups will appear here.</p>
      <ul v-else class="mt-2 divide-y divide-line">
        <li v-for="entry in wallet.activity" :key="entry.id" class="flex items-center justify-between gap-3 py-4">
          <div class="flex items-center gap-3">
            <CreditCard aria-hidden="true" class="size-5 shrink-0 text-mint-700" />
            <div>
              <p class="text-sm font-semibold">Demo card top-up</p>
              <time :datetime="entry.date.toISOString()" class="text-xs text-ink-500">{{ date.format(entry.date) }}</time>
            </div>
          </div>
          <div class="text-right">
            <p class="text-sm font-semibold text-mint-700">+{{ money(entry.amount) }}</p>
            <p class="text-xs text-ink-500">Completed</p>
          </div>
        </li>
      </ul>
    </section>

    <dialog ref="dialog" aria-labelledby="top-up-title" class="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-line bg-white p-6 shadow-xl backdrop:bg-black/30" @cancel.prevent="closeDialog">
      <form v-if="step === 'amount'" class="space-y-4" @submit.prevent="reviewTopUp">
        <h2 id="top-up-title" class="text-xl font-semibold">Top up by card</h2>
        <p class="text-sm text-ink-500">Choose how much to add to your demo wallet.</p>
        <label class="grid gap-1 text-sm font-medium">
          Amount in KES
          <input v-model="amount" inputmode="decimal" required class="rounded-xl border border-line px-3 py-2" @input="error = ''" />
        </label>
        <div class="flex flex-wrap gap-2" aria-label="Suggested amounts">
          <button v-for="suggestion in suggestedAmounts" :key="suggestion" type="button"
            :aria-pressed="amount === String(suggestion)"
            class="rounded-lg border border-line px-3 py-2 text-sm aria-pressed:bg-mint-50"
            @click="amount = String(suggestion); error = ''">
            {{ suggestion.toLocaleString('en-KE') }}
          </button>
        </div>
        <p v-if="error" role="alert" class="text-sm text-red-800">{{ error }}</p>
        <div class="flex justify-end gap-3">
          <button type="button" class="rounded-xl border border-line px-4 py-2 text-sm" @click="closeDialog">Cancel</button>
          <button class="rounded-xl bg-mint-700 px-4 py-2 text-sm font-semibold text-white">Continue</button>
        </div>
      </form>

      <div v-else-if="step === 'review'" class="space-y-4">
        <h2 id="top-up-title" class="text-xl font-semibold">Review top-up</h2>
        <dl class="space-y-3 rounded-xl bg-surface-soft p-4 text-sm">
          <div class="flex justify-between gap-3"><dt>Payment method</dt><dd>Card via Paystack</dd></div>
          <div class="flex justify-between gap-3"><dt>Amount</dt><dd class="font-semibold">{{ money(pendingAmount) }}</dd></div>
        </dl>
        <p class="text-sm text-ink-500">This simulates a successful card payment. No charge will be made.</p>
        <div class="flex justify-end gap-3">
          <button type="button" class="rounded-xl border border-line px-4 py-2 text-sm" @click="step = 'amount'">Back</button>
          <button type="button" class="rounded-xl bg-mint-700 px-4 py-2 text-sm font-semibold text-white" @click="simulatePayment">Simulate payment</button>
        </div>
      </div>

      <div v-else-if="step === 'processing'" role="status" class="flex items-center gap-3 py-2">
        <LoaderCircle aria-hidden="true" class="size-6 animate-spin text-mint-700 motion-reduce:animate-none" />
        <h2 id="top-up-title" class="text-lg font-semibold">Processing demo payment</h2>
      </div>

      <div v-else class="space-y-4">
        <CheckCircle2 aria-hidden="true" class="size-8 text-mint-700" />
        <h2 id="top-up-title" class="text-xl font-semibold">Demo top-up complete</h2>
        <p role="status" class="text-sm">{{ money(pendingAmount) }} was added. Your demo balance is {{ money(wallet.balance) }}.</p>
        <button type="button" class="rounded-xl bg-mint-700 px-4 py-2 text-sm font-semibold text-white" @click="closeDialog">Done</button>
      </div>
    </dialog>
  </div>
</template>
