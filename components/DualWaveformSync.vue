<script setup>
import { computed } from 'vue'
import WavesurferWaveform from './WavesurferWaveform.vue'

const props = defineProps({
  videoAudioUrl: String,
  studioAudioFile: Object,
  offset: { type: Number, default: 0 },
  trimStart: { type: Number, default: 0 },
  trimEnd: { type: Number, default: 0 },
})
const emit = defineEmits(['update:offset', 'update:trim'])

const studioAudioUrl = computed(() => {
  if (!props.studioAudioFile) return ''
  return props.studioAudioFile.blobUrl || (typeof window !== 'undefined' ? URL.createObjectURL(props.studioAudioFile) : '')
})

const handleStudioOffset = (val) => {
  emit('update:offset', val)
}

const adjustOffset = (amount) => {
  emit('update:offset', props.offset + amount)
}

const resetOffset = () => {
  emit('update:offset', 0)
}
</script>

<template>
  <div class="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden backdrop-blur-md">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        <h3 class="text-lg font-bold text-white flex items-center gap-2">
          <Icon name="lucide:sliders-horizontal" class="w-5 h-5 text-lime-400" />
          Tactile Alignment
        </h3>
        <p class="text-xs text-zinc-400 mt-1">
          Drag the Studio Audio waveform left or right relative to the camera track, or use precision steps.
        </p>
      </div>

      <!-- Quick Reset & Value Display -->
      <div class="flex items-center gap-3">
        <span class="font-mono text-xs text-zinc-400">Current:</span>
        <div class="font-mono text-sm font-bold text-lime-400 bg-lime-950/40 border border-lime-900/60 px-3 py-1 rounded-xl">
          {{ offset > 0 ? '+' : '' }}{{ offset }} ms
        </div>
        <button
          @click="resetOffset"
          class="text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white px-3 py-1.5 rounded-xl border border-zinc-700/50 transition-all active:scale-95"
        >
          Reset
        </button>
      </div>
    </div>

    <!-- Timeline Grid Area -->
    <div class="relative space-y-6 select-none bg-zinc-950/30 p-4 rounded-2xl border border-zinc-800/50">
      
      <!-- Shared Vertical playhead guide line -->
      <div class="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[2px] bg-red-500/80 z-20 pointer-events-none shadow-[0_0_10px_rgba(239,68,68,0.5)]">
        <!-- Playhead badge -->
        <div class="absolute -top-2 left-1/2 -translate-x-1/2 bg-red-500 text-[8px] text-white font-bold px-1.5 py-0.5 rounded tracking-wider uppercase shadow">
          Sync
        </div>
      </div>

      <!-- Tracks -->
      <div class="space-y-4">
        <!-- Studio Track (Active slider) -->
        <div class="relative">
          <div class="flex justify-between items-center mb-1.5">
            <span class="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 rounded-full bg-lime-400"></span>
              DAW Studio Audio (Draggable)
            </span>
          </div>
          <WavesurferWaveform
            :audio-url="studioAudioUrl"
            :offset="offset"
            wave-color="#27272a"
            progress-color="#a3e635"
            @update:offset="handleStudioOffset"
          />
        </div>

        <!-- Video Scratch Audio Track (Fixed anchor) -->
        <div>
          <div class="flex justify-between items-center mb-1.5">
            <span class="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 rounded-full bg-zinc-500"></span>
              Video Camera Audio (Reference Anchor)
            </span>
          </div>
          <WavesurferWaveform
            :audio-url="videoAudioUrl"
            :offset="0"
            wave-color="#18181b"
            progress-color="#71717a"
            class="pointer-events-none opacity-60"
          />
        </div>
      </div>
    </div>

    <!-- Precision Control Deck -->
    <div class="mt-6 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-zinc-800/80">
      <div class="flex items-center gap-2">
        <span class="text-xs text-zinc-400 font-medium">Fine Tune Offset:</span>
        <div class="flex gap-1">
          <button
            @click="adjustOffset(-50)"
            class="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white px-2.5 py-1.5 rounded-lg text-xs font-mono border border-zinc-700/50 transition-all active:scale-95"
            title="Nudge back 50ms"
          >
            -50ms
          </button>
          <button
            @click="adjustOffset(-10)"
            class="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white px-2.5 py-1.5 rounded-lg text-xs font-mono border border-zinc-700/50 transition-all active:scale-95"
            title="Nudge back 10ms"
          >
            -10ms
          </button>
          <button
            @click="adjustOffset(10)"
            class="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white px-2.5 py-1.5 rounded-lg text-xs font-mono border border-zinc-700/50 transition-all active:scale-95"
            title="Nudge forward 10ms"
          >
            +10ms
          </button>
          <button
            @click="adjustOffset(50)"
            class="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white px-2.5 py-1.5 rounded-lg text-xs font-mono border border-zinc-700/50 transition-all active:scale-95"
            title="Nudge forward 50ms"
          >
            +50ms
          </button>
        </div>
      </div>

      <div class="text-[10px] text-zinc-500 font-medium max-w-xs text-right">
        Align the peaks (transients) of the audio waveforms visually under the red sync line to achieve professional sync.
      </div>
    </div>
  </div>
</template>
 
