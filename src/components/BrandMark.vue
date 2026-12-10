<script setup>
defineProps({
  size: {
    type: String,
    default: 'md',
  },
  showSubtitle: {
    type: Boolean,
    default: false,
  },
})
</script>

<template>
  <div class="inline-flex items-center gap-2.5 select-none">
    <div
      class="relative flex items-center justify-center rounded-xl bg-mint-500/12 border border-mint-500/20 overflow-hidden shrink-0"
      :class="size === 'lg' ? 'w-10 h-10' : size === 'sm' ? 'w-8 h-8' : 'w-9 h-9'"
    >
      <img
        src="/ngemi-mark.png"
        alt="Ngemi"
        class="w-full h-full object-contain p-1"
      />
    </div>
    <div class="leading-tight">
      <span
        class="font-display font-bold tracking-tight text-ink-900"
        :class="size === 'lg' ? 'text-xl' : size === 'sm' ? 'text-base' : 'text-lg'"
      >
        Ngemi
      </span>
      <p v-if="showSubtitle" class="text-[11px] font-medium text-ink-500 -mt-0.5">
        School Finance
      </p>
    </div>
  </div>
</template>
