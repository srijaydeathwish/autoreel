<script setup>
import { ref, watch, computed } from 'vue'

const props = defineProps({
  offset: {
    type: Number,
    default: 0,
  },
  min: {
    type: Number,
    default: -15000,
  },
  max: {
    type: Number,
    default: 15000,
  },
})

const emit = defineEmits(['update:offset'])

const localOffset = ref(props.offset)

watch(() => props.offset, (val) => {
  localOffset.value = val
})

const offsetSeconds = computed(() => (localOffset.value / 1000).toFixed(2))

const updateOffset = (val) => {
  const next = Math.round(Number(val))
  localOffset.value = next
  emit('update:offset', next)
}

const nudge = (amount) => {
  updateOffset(clamp(localOffset.value + amount, props.min, props.max))
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}
</script>

<template>
  <div class="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-4">
    <div class="flex items-center justify-between gap-3">
      <div>
        <h4 class="text-sm font-bold text-white">Manual Sync Offset</h4>
        <p class="text-[10px] text-zinc-500 mt-0.5">
          Positive delays studio audio. Negative advances studio audio.
        </p>
      </div>
      <div class="text-right">
        <div class="font-mono text-sm font-bold text-lime-400">
          {{ localOffset > 0 ? '+' : '' }}{{ localOffset }} ms
        </div>
        <div class="font-mono text-[10px] text-zinc-500">
          {{ localOffset > 0 ? '+' : '' }}{{ offsetSeconds }} s
        </div>
      </div>
    </div>

    <input
      type="range"
      :min="min"
      :max="max"
      step="1"
      class="w-full accent-lime-400"
      v-model.number="localOffset"
      @input="updateOffset($event.target.value)"
    />

    <div class="flex items-center gap-2">
      <input
        type="number"
        :min="min"
        :max="max"
        step="1"
        class="w-28 bg-zinc-900 text-lime-300 rounded-lg px-2.5 py-1.5 border border-zinc-700 focus:outline-none focus:border-lime-500 font-mono text-sm"
        v-model.number="localOffset"
        @input="updateOffset($event.target.value)"
      />
      <span class="text-xs text-zinc-500">ms</span>
      <div class="flex gap-1 ml-auto">
        <button
          type="button"
          class="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-2 py-1 rounded-lg text-xs font-mono border border-zinc-700/50"
          @click="nudge(-100)"
        >
          -100
        </button>
        <button
          type="button"
          class="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-2 py-1 rounded-lg text-xs font-mono border border-zinc-700/50"
          @click="nudge(100)"
        >
          +100
        </button>
      </div>
    </div>
  </div>
</template>