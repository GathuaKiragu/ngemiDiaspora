<script setup>
import { CircleHelp } from 'lucide-vue-next'

defineProps({ label: { type: String, required: true } })
</script>

<template>
  <details class="relative inline-block align-middle text-left" @keydown.esc.stop.prevent="$event.currentTarget.open = false">
    <summary
      class="flex h-7 w-7 cursor-pointer list-none items-center justify-center rounded-full text-mint-700 hover:bg-mint-100 focus-visible:ring-2 focus-visible:ring-mint-500 [&::-webkit-details-marker]:hidden"
      :aria-label="'Help with ' + label"
    >
      <CircleHelp class="size-4" aria-hidden="true" />
    </summary>
    <div class="absolute left-0 top-full z-10 w-52 max-w-[65vw] rounded-lg border border-line bg-white p-3 text-xs font-normal leading-relaxed text-ink-700 shadow-md">
      <slot />
    </div>
  </details>
</template>
