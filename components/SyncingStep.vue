<script setup>
/**
 * SyncingStep — Step 2 of 3.
 */
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
/**
 * Shown while auto-sync runs. Displays animated stages, error state, retry.
 */
const props = defineProps({
  loading: { type: Boolean, default: true },
  error: { type: String, default: '' },
  offsetResult: { type: Number, default: null },
})

const emit = defineEmits(['retry'])

// Animated stage messages
const stages = [
  { icon: 'lucide:file-audio', label: 'Extracting camera audio track…' },
  { icon: 'lucide:waveform', label: 'Building waveform fingerprints…' },
  { icon: 'lucide:search', label: 'Finding sync point…' },
  { icon: 'lucide:check-circle', label: 'Sync detected!' },
]

const currentStage = ref(0)
let stageInterval = null

onMounted(() => {
  stageInterval = setInterval(() => {
    if (currentStage.value < stages.length - 2) {
      currentStage.value++
    }
  }, 2200)
})

onBeforeUnmount(() => clearInterval(stageInterval))

watch(() => props.loading, (loading) => {
  if (!loading && !props.error) {
    currentStage.value = stages.length - 1
    clearInterval(stageInterval)
  }
})
</script>

<template>
  <div class="min-h-screen flex flex-col items-center justify-center px-6 py-16">
    <div class="w-full max-w-md text-center space-y-8 bg-white border border-zinc-200/80 rounded-3xl p-8 shadow-xl">

      <!-- Icon -->
      <div class="relative inline-flex">
        <div class="w-20 h-20 rounded-3xl bg-zinc-950 text-white flex items-center justify-center shadow-lg">
          <Icon
            v-if="!error"
            name="lucide:zap"
            class="w-10 h-10 text-red-500"
            :class="loading ? 'animate-pulse' : ''"
          />
          <Icon v-else name="lucide:alert-circle" class="w-10 h-10 text-red-500" />
        </div>
        <!-- Pulse rings -->
        <div v-if="loading" class="absolute inset-0 rounded-3xl border border-red-500/40 animate-ping" />
      </div>

      <!-- Title -->
      <div class="space-y-2">
        <h2 class="text-2xl font-black text-zinc-950 tracking-tight">
          {{ error ? 'Sync Failed' : loading ? 'Detecting Sync Point…' : 'Sync Complete!' }}
        </h2>
        <p v-if="!error && offsetResult !== null && !loading" class="text-red-600 font-mono text-base font-bold">
          Offset: {{ offsetResult > 0 ? '+' : '' }}{{ offsetResult }} ms
        </p>
      </div>

      <!-- Stages -->
      <div v-if="!error" class="space-y-3 text-left">
        <div
          v-for="(stage, i) in stages"
          :key="i"
          class="flex items-center gap-3 transition-all duration-500"
          :class="i > currentStage ? 'opacity-30' : i === currentStage && loading ? 'opacity-100' : 'opacity-70'"
        >
          <div
            class="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
            :class="i < currentStage
              ? 'bg-zinc-950 text-white'
              : i === currentStage
                ? 'bg-red-50 border border-red-200 text-red-600'
                : 'bg-zinc-100 border border-zinc-200'"
          >
            <Icon
              v-if="i < currentStage || (!loading && i === stages.length - 1)"
              name="lucide:check"
              class="w-3.5 h-3.5 text-red-500"
            />
            <Icon
              v-else-if="i === currentStage && loading"
              name="lucide:loader-2"
              class="w-3.5 h-3.5 text-red-600 animate-spin"
            />
            <div v-else class="w-1.5 h-1.5 rounded-full bg-zinc-400" />
          </div>
          <span
            class="text-xs font-bold"
            :class="i === currentStage ? 'text-zinc-950' : 'text-zinc-500'"
          >
            {{ stage.label }}
          </span>
        </div>
      </div>

      <!-- Error state -->
      <div v-if="error" class="bg-red-50 border border-red-200 rounded-2xl p-5 space-y-4 text-left">
        <div class="flex items-start gap-3">
          <Icon name="lucide:alert-circle" class="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <p class="text-sm font-bold text-red-950 mb-1">Could not detect sync</p>
            <p class="text-xs text-zinc-600 leading-relaxed font-medium">{{ error }}</p>
          </div>
        </div>
        <div class="flex gap-3">
          <button
            type="button"
            class="flex-1 bg-zinc-950 hover:bg-red-600 text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow-md"
            @click="emit('retry')"
          >
            Try again
          </button>
        </div>
        <p class="text-[10px] text-zinc-500 leading-relaxed">
          If auto-sync fails, you can still align manually in the editor.
        </p>
        <!-- Offer to skip to editor anyway -->
        <button
          type="button"
          class="w-full text-xs text-zinc-600 hover:text-zinc-950 font-bold underline transition-colors"
          @click="emit('skip')"
        >
          Skip auto-sync and align manually →
        </button>
      </div>

      <p v-if="loading" class="text-xs text-zinc-500 font-medium">
        This usually takes 5–15 seconds depending on file length
      </p>
    </div>
  </div>
</template>
