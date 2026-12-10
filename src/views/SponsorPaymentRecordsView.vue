<script setup>
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { LoaderCircle } from 'lucide-vue-next'
import { paymentsApi, receiptsApi } from '@/services/api'

const props = defineProps({ receipts: Boolean })
const records = ref(null)
const error = ref('')
const progress = ref('')
const dialog = ref(null)
let requestId = 0

const buttonClass = 'rounded-xl border border-line px-3 py-2 text-sm font-semibold disabled:opacity-50'

async function run(label, task) {
  const id = ++requestId
  progress.value = label
  error.value = ''
  await nextTick()
  if (id !== requestId) return
  if (dialog.value && !dialog.value.open) dialog.value.showModal()
  const isCurrent = () => id === requestId
  try {
    await task(isCurrent)
  } catch (err) {
    if (isCurrent()) error.value = err.message || 'Something went wrong. Please try again.'
  } finally {
    if (isCurrent()) {
      dialog.value?.close()
      progress.value = ''
    }
  }
}

function load(page = 1) {
  const list = props.receipts ? receiptsApi.listReceipts : paymentsApi.listPayments
  return run(props.receipts ? 'Loading receipts' : 'Loading payment history', async (isCurrent) => {
    const result = await list({ page })
    if (isCurrent()) records.value = result
  })
}

function download(receipt) {
  return run('Preparing receipt PDF', async (isCurrent) => {
    const file = await receiptsApi.downloadReceipt(receipt.receipt_id)
    if (!isCurrent()) return
    if (!file?.content_base64) throw new Error('The receipt file is unavailable.')
    const bytes = Uint8Array.from(atob(file.content_base64), (character) => character.charCodeAt(0))
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }))
    const link = document.createElement('a')
    link.href = url
    link.download = file.file_name || 'receipt.pdf'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  })
}

watch(() => props.receipts, () => {
  records.value = null
  load()
}, { immediate: true })

onBeforeUnmount(() => {
  requestId++
  dialog.value?.close()
})
</script>

<template>
  <div class="space-y-5">
    <h1 class="text-2xl font-semibold">{{ receipts ? 'Receipts' : 'Payment History' }}</h1>

    <dialog ref="dialog" aria-labelledby="payment-progress" class="m-auto rounded-2xl border border-line bg-white p-6 shadow-xl backdrop:bg-black/30" @cancel.prevent>
      <p id="payment-progress" role="status" class="flex items-center gap-3 font-medium">
        <LoaderCircle aria-hidden="true" class="h-5 w-5 animate-spin motion-reduce:animate-none" />
        {{ progress }}
      </p>
    </dialog>

    <p v-if="error" role="alert" class="rounded-xl bg-red-50 p-3 text-sm text-red-800">{{ error }}</p>

    <section class="calm-card space-y-4 p-5" :aria-busy="!!progress">
      <div class="flex justify-end">
        <button :class="buttonClass" :disabled="!!progress" @click="load(records?.page)">Refresh</button>
      </div>
      <p v-if="records && !records.items.length" class="text-sm text-ink-500">
        {{ receipts ? 'You have no receipts yet.' : 'You have no school fee payments yet.' }}
      </p>
      <div v-if="records?.items.length" class="overflow-x-auto">
        <table class="w-full min-w-max text-left text-sm">
          <thead>
            <tr>
              <th scope="col" class="p-2">Date</th>
              <th scope="col" class="p-2">Student</th>
              <th scope="col" class="p-2">Amount</th>
              <th scope="col" class="p-2">Status</th>
              <th scope="col" class="p-2">{{ receipts ? 'PDF' : 'Reference' }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in records.items" :key="receipts ? item.receipt_id : item.transaction_id" class="border-t border-line">
              <td class="p-2">{{ (receipts ? item.issued_at : item.created_at)?.slice(0, 10) }}</td>
              <td class="p-2">
                {{ item.student_name }}
                <span class="block text-ink-500">{{ item.school.name }}</span>
              </td>
              <td class="p-2">{{ item.payment_currency }} {{ receipts ? item.total_paid : item.total_payable }}</td>
              <td class="p-2">
                <span class="capitalize">{{ item.status.toLowerCase().replaceAll('_', ' ') }}</span>
                <span v-if="item.failure_reason" class="block text-ink-500">{{ item.failure_reason }}</span>
              </td>
              <td class="p-2">
                <button v-if="receipts" :class="buttonClass" :disabled="!!progress"
                  :aria-label="'Download receipt ' + item.receipt_id" @click="download(item)">Download</button>
                <span v-else>{{ item.transaction_id }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="records && records.total > records.page_size" class="flex items-center gap-3">
        <button :class="buttonClass" :disabled="!!progress || records.page <= 1" @click="load(records.page - 1)">Previous</button>
        <span class="text-sm">Page {{ records.page }}</span>
        <button :class="buttonClass" :disabled="!!progress || records.page * records.page_size >= records.total" @click="load(records.page + 1)">Next</button>
      </div>
    </section>
  </div>
</template>
