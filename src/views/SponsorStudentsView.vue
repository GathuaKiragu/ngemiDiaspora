<script setup>
import { nextTick, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { LoaderCircle } from 'lucide-vue-next'
import HelpTip from '@/components/HelpTip.vue'
import SchoolSearchBox from '@/components/SchoolSearchBox.vue'
import { sponsorApi } from '@/services/api'

const route = useRoute()
const school = ref(typeof route.query.school === 'string' && typeof route.query.school_name === 'string'
  ? { id: route.query.school, name: route.query.school_name }
  : null)
const admission = ref('')
const match = ref(null)
const students = ref(null)
const journalStudent = ref(null)
const journal = ref(null)
const journalPage = ref(1)
const journalHeading = ref(null)
const removeStudent = ref(null)
const progressDialog = ref(null)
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
    progressDialog.value?.showModal()
    await task()
  } catch (err) {
    error.value = err.message || 'Something went wrong. Please try again.'
  } finally {
    progressDialog.value?.close()
    busy.value = ''
  }
}

function loadStudents(page = 1) {
  return run('Getting your student list', async () => {
    students.value = await sponsorApi.listMyStudents(page)
  })
}

function selectSchool(selected) {
  if (busy.value) return
  school.value = selected
  match.value = null
}

function lookup() {
  const admissionNumber = admission.value.trim()
  if (!school.value || !admissionNumber) return
  return run('Finding the student', async () => {
    match.value = null
    match.value = await sponsorApi.lookupStudent(school.value.id, admissionNumber)
  })
}

function updateLink(student, linking) {
  return run(linking ? 'Linking the student' : 'Removing the student', async () => {
    const method = linking ? sponsorApi.linkStudent : sponsorApi.unlinkStudent
    const result = await method(student.school.id, student.admission_number)
    if (result?.linked !== linking) throw new Error('The student link could not be updated.')
    match.value = null
    removeStudent.value = null
    if (linking) admission.value = ''
    if (journalStudent.value?.school.id === student.school.id &&
        journalStudent.value?.admission_number === student.admission_number) {
      journalStudent.value = null
      journal.value = null
    }
    status.value = linking ? 'Student linked.' : 'Student removed from your list.'
    students.value = await sponsorApi.listMyStudents()
  })
}

async function loadJournal(student, page = 1) {
  if (busy.value) return
  await run('Getting fee activity', async () => {
    journalStudent.value = student
    journalPage.value = page
    journal.value = null
    journal.value = await sponsorApi.getStudentJournal(student.school.id, student.admission_number, page)
  })
  if (page === 1) {
    await nextTick()
    journalHeading.value?.focus()
  }
}

function money(amount, currency) {
  if (amount == null) return '—'
  return [currency, amount].filter(Boolean).join(' ')
}

function hasNext(result) {
  return result.page * result.page_size < result.total
}

onMounted(() => loadStudents())
</script>

<template>
  <div class="space-y-5">
    <dialog
      ref="progressDialog"
      aria-labelledby="student-progress"
      class="student-progress-dialog m-auto w-[calc(100%-2rem)] max-w-xs rounded-3xl border border-white/80 bg-white/80 px-6 py-7 text-ink-900 shadow-2xl backdrop-blur-xl backdrop:bg-ink-900/25 backdrop:backdrop-blur-sm"
      @cancel.prevent
    >
      <div class="grid justify-items-center gap-4 text-center">
        <span class="grid size-12 place-items-center rounded-2xl bg-mint-100/80 text-mint-700">
          <LoaderCircle aria-hidden="true" class="size-6 animate-spin motion-reduce:animate-none" />
        </span>
        <p id="student-progress" role="status" class="text-sm font-semibold">{{ busy }}</p>
      </div>
    </dialog>
    <header>
      <h1 class="text-2xl font-semibold">My Students</h1>
      <p class="mt-1 max-w-2xl text-sm leading-relaxed text-ink-500">
        Keep track of school fees for the students you sponsor. Link a student once, then come back to see what’s due and how their balance has changed.
      </p>
    </header>
    <p v-if="error" role="alert" class="rounded-xl bg-red-50 p-3 text-sm text-red-800">{{ error }}</p>
    <p v-if="status" role="status" class="rounded-xl bg-mint-50 p-3 text-sm">{{ status }}</p>

    <section class="calm-card space-y-4 p-5" aria-labelledby="link-student">
      <h2 id="link-student" class="text-lg font-semibold">Link a student</h2>
      <p class="text-sm text-ink-500">Choose the school, enter the student’s admission number, and confirm the name before linking.</p>
      <div v-if="school" class="flex flex-wrap items-center gap-3">
        <p>School <strong>{{ school.name }}</strong></p>
        <button :class="buttonClass" :disabled="!!busy" @click="school = null; match = null">Change school</button>
      </div>
      <SchoolSearchBox v-else picker :quick-terms="[]" @select="selectSchool" />
      <form v-if="school" class="flex flex-wrap items-end gap-3" @submit.prevent="lookup">
        <div class="grid gap-1 text-sm font-medium">
          <div class="flex flex-wrap items-center gap-1">
            <label for="student-admission">Admission number</label>
            <HelpTip label="the admission number">Use the number assigned by the school. It usually appears on school records or fee statements.</HelpTip>
          </div>
          <input id="student-admission" v-model="admission" :class="inputClass" :disabled="!!busy" required @input="match = null" />
        </div>
        <button :class="buttonClass" :disabled="!!busy || !admission.trim()">
          Find student
        </button>
      </form>
      <div v-if="match" class="student-content-enter flex flex-wrap items-center justify-between gap-3 rounded-xl bg-mint-50 p-4">
        <div>
          <p class="text-xs font-medium text-ink-500">Student found</p>
          <p class="font-semibold">{{ match.student_name }}</p>
          <p class="text-sm">{{ match.school.name }} · {{ match.admission_number }}</p>
          <p v-if="match.class_grade" class="text-sm">{{ match.class_grade }}</p>
        </div>
        <button :class="buttonClass" :disabled="!!busy" @click="updateLink(match, true)">Link student</button>
      </div>
    </section>

    <section class="calm-card space-y-4 p-5" aria-labelledby="linked-students">
      <div class="flex items-center justify-between gap-3">
        <h2 id="linked-students" class="text-lg font-semibold">Linked students <span v-if="students">({{ students.total }})</span></h2>
        <button :class="buttonClass" :disabled="!!busy" @click="loadStudents(students?.page)">Refresh</button>
      </div>
      <p v-if="students && !students.items.length" class="rounded-xl bg-surface-soft p-4 text-sm text-ink-500">
        No students linked yet. Start with a school and admission number above to see the student’s fees here.
      </p>
      <ul v-if="students?.items.length" class="student-content-enter divide-y divide-line">
        <li v-for="student in students.items" :key="JSON.stringify([student.school.id, student.admission_number])" class="space-y-3 py-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 class="font-semibold">{{ student.student_name }}</h3>
              <p class="text-sm text-ink-500">{{ student.school.name }} · {{ student.admission_number }}</p>
              <p v-if="student.class_grade" class="text-sm text-ink-500">{{ student.class_grade }}</p>
            </div>
            <div class="flex flex-wrap gap-2">
              <button :class="buttonClass" :disabled="!!busy" @click="loadJournal(student)">View fee activity</button>
              <button :class="buttonClass" :disabled="!!busy" @click="removeStudent = student">Remove</button>
            </div>
          </div>
          <div v-if="student.total_outstanding != null" class="space-y-2 rounded-xl bg-surface-soft p-4">
            <div class="flex items-center gap-1 text-sm font-medium">
              <span>Total fees still due</span>
              <HelpTip label="total fees due">The amount still owed for the current term plus any unpaid fees from earlier terms.</HelpTip>
            </div>
            <p class="text-xl font-semibold tabular-nums">{{ money(student.total_outstanding, student.currency) }}</p>
            <dl class="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <div v-if="student.outstanding_balance != null">
                <dt class="text-ink-500">{{ student.term || 'Current term' }}</dt>
                <dd class="font-medium tabular-nums">{{ money(student.outstanding_balance, student.currency) }}</dd>
              </div>
              <div v-if="student.arrears_total != null">
                <dt class="text-ink-500">Unpaid from earlier terms</dt>
                <dd class="font-medium tabular-nums">{{ money(student.arrears_total, student.currency) }}</dd>
              </div>
              <div v-if="Number(student.credit_balance) > 0">
                <dt class="text-ink-500">Fee credit</dt>
                <dd class="font-medium tabular-nums">{{ money(student.credit_balance, student.currency) }}</dd>
              </div>
            </dl>
          </div>
          <p v-else class="rounded-xl bg-surface-soft p-4 text-sm text-ink-500">Fee balances are unavailable for this student.</p>
          <div v-if="removeStudent === student" class="flex flex-wrap items-center gap-2 text-sm">
            <p>Remove {{ student.student_name }} from your list?</p>
            <p class="text-ink-500">You can link them again using their admission number.</p>
            <button :class="buttonClass" :disabled="!!busy" @click="updateLink(student, false)">Confirm removal</button>
            <button :class="buttonClass" :disabled="!!busy" @click="removeStudent = null">Cancel</button>
          </div>
        </li>
      </ul>
      <div v-if="students && students.total > students.page_size" class="flex items-center gap-3">
        <button :class="buttonClass" :disabled="!!busy || students.page <= 1" @click="loadStudents(students.page - 1)">Previous</button>
        <span class="text-sm">Page {{ students.page }}</span>
        <button :class="buttonClass" :disabled="!!busy || !hasNext(students)" @click="loadStudents(students.page + 1)">Next</button>
      </div>
    </section>

    <section v-if="journalStudent" class="calm-card space-y-4 p-5" aria-labelledby="journal">
      <div class="flex items-center justify-between gap-3">
        <h2 id="journal" ref="journalHeading" tabindex="-1" class="scroll-mt-24 text-lg font-semibold">Fee activity for {{ journalStudent.student_name }}</h2>
        <button :class="buttonClass" :disabled="!!busy" @click="journalStudent = null; journal = null">Close</button>
      </div>
      <div class="flex flex-wrap items-center gap-1 text-sm text-ink-500">
        <span>How the fee balance changed</span>
        <HelpTip label="fee activity">Each entry shows a charge, payment, credit, or adjustment and the balance after it. A negative balance means the student has fee credit.</HelpTip>
      </div>
      <p v-if="journal && !journal.items.length">There are no fee entries yet.</p>
      <button v-else-if="!journal && !busy" :class="buttonClass" @click="loadJournal(journalStudent, journalPage)">Retry</button>
      <div v-if="journal?.items.length" class="student-content-enter overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr>
              <th scope="col" class="p-2">Date</th>
              <th scope="col" class="p-2">Entry</th>
              <th scope="col" class="p-2">Charge</th>
              <th scope="col" class="p-2">Payment or credit</th>
              <th scope="col" class="p-2">Balance after entry</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(entry, index) in journal.items" :key="index" class="border-t border-line">
              <td class="p-2">{{ entry.posted_at.slice(0, 10) }}</td>
              <td class="p-2">
                {{ entry.description || entry.entry_type.replaceAll('_', ' ') }}
                <span v-if="entry.term_name" class="block text-ink-500">{{ entry.term_name }}</span>
                <span v-if="entry.paid_by_you" class="block text-ink-500">Paid by you</span>
              </td>
              <td class="p-2">{{ money(entry.charge, entry.currency) }}</td>
              <td class="p-2">{{ money(entry.payment_or_credit, entry.currency) }}</td>
              <td class="p-2">{{ money(entry.balance_after, entry.currency) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="journal && journal.total > journal.page_size" class="flex items-center gap-3">
        <button :class="buttonClass" :disabled="!!busy || journal.page <= 1" @click="loadJournal(journalStudent, journal.page - 1)">Previous</button>
        <span class="text-sm">Page {{ journal.page }}</span>
        <button :class="buttonClass" :disabled="!!busy || !hasNext(journal)" @click="loadJournal(journalStudent, journal.page + 1)">Next</button>
      </div>
    </section>
  </div>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .student-progress-dialog[open] {
    animation: progress-enter 180ms cubic-bezier(0.2, 0.75, 0.25, 1) both;
  }

  .student-progress-dialog[open]::backdrop {
    animation: backdrop-enter 180ms ease-out both;
  }

  .student-content-enter {
    animation: content-enter 220ms ease-out both;
  }

  @keyframes progress-enter {
    from { opacity: 0; transform: translateY(6px) scale(0.97); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }

  @keyframes backdrop-enter {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes content-enter {
    from { opacity: 0; transform: translateY(4px); }
    to { opacity: 1; transform: translateY(0); }
  }
}
</style>
