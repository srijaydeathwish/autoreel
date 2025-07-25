<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  videoFile: File,
  audioFile: File,
  offset: { type: Number, default: 0 }
})

const videoRef = ref(null)
const audioRef = ref(null)

const videoUrl = computed(() => (typeof window !== 'undefined' && props.videoFile) ? URL.createObjectURL(props.videoFile) : '')
const audioUrl = computed(() => (typeof window !== 'undefined' && props.audioFile) ? URL.createObjectURL(props.audioFile) : '')

const playSynced = () => {
  if (!videoRef.value || !audioRef.value) return
  videoRef.value.currentTime = 0
  audioRef.value.currentTime = Math.max(0, -props.offset)
  videoRef.value.play()
  setTimeout(() => {
    audioRef.value.play()
  }, props.offset > 0 ? props.offset * 1000 : 0)
}
</script>

<template>
  <div class="bg-gray-800/50 rounded-xl p-6 shadow-lg">
    <div class="mb-4">
      <div class="text-white font-semibold mb-2">Preview Synced Video & Audio</div>
      <div class="flex flex-col md:flex-row md:space-x-8">
        <div class="flex-1 mb-4 md:mb-0">
          <client-only>
            <template v-if="videoFile">
              <video
                ref="videoRef"
                :src="videoUrl"
                controls
                class="w-full rounded shadow"
              />
            </template>
            <template v-else>
              <div class="h-32 flex items-center justify-center text-gray-400 bg-gray-700 rounded">No video loaded</div>
            </template>
          </client-only>
        </div>
        <div class="flex-1">
          <client-only>
            <template v-if="audioFile">
              <audio
                ref="audioRef"
                :src="audioUrl"
                controls
                class="w-full"
              />
            </template>
            <template v-else>
              <div class="h-16 flex items-center justify-center text-gray-400 bg-gray-700 rounded">No audio loaded</div>
            </template>
          </client-only>
        </div>
      </div>
    </div>
    <button
      class="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-full transition-all"
      :disabled="!videoFile || !audioFile"
      @click="playSynced"
    >
      Sync & Play
    </button>
    <div class="text-xs text-gray-400 mt-2">(This is a simple preview. Offset is simulated by delaying audio or video start.)</div>
  </div>
</template> 
