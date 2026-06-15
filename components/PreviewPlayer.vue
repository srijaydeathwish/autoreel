<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  videoFile: File,
  audioFile: File,
  offset: { type: Number, default: 0 }, // ms
  trimStart: { type: Number, default: 0 }, // ms
  trimEnd: { type: Number, default: 0 } // ms
})

const videoRef = ref(null)
const audioRef = ref(null)

const videoUrl = computed(() => (typeof window !== 'undefined' && props.videoFile) ? URL.createObjectURL(props.videoFile) : '')
const audioUrl = computed(() => (typeof window !== 'undefined' && props.audioFile) ? URL.createObjectURL(props.audioFile) : '')

const playSynced = () => {
  if (!videoRef.value || !audioRef.value) return
  videoRef.value.currentTime = 0
  audioRef.value.currentTime = props.trimStart / 1000
  // Stop audio at trimEnd
  const stopAt = audioRef.value.duration - (props.trimEnd / 1000)
  const stopListener = () => {
    if (audioRef.value.currentTime >= stopAt) {
      audioRef.value.pause()
      audioRef.value.removeEventListener('timeupdate', stopListener)
    }
  }
  audioRef.value.addEventListener('timeupdate', stopListener)
  // If offset < 0, audio starts first, then video
  // If offset > 0, video starts first, then audio
  if (props.offset < 0) {
    audioRef.value.play()
    setTimeout(() => {
      videoRef.value.play()
    }, Math.abs(props.offset))
  } else if (props.offset > 0) {
    videoRef.value.play()
    setTimeout(() => {
      audioRef.value.play()
    }, props.offset)
  } else {
    videoRef.value.play()
    audioRef.value.play()
  }
}
</script>

<template>
  <div class="bg-gray-800/50 rounded-xl p-6 shadow-lg">
    <div class="mb-4">
      <div class="text-white font-semibold mb-2">Preview Synced Video & Audio (Browser Only)</div>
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
    <div class="text-xs text-gray-400 mt-2">
      (Offset: <span :class="{'text-green-400': offset < 0, 'text-yellow-400': offset > 0, 'text-white': offset === 0}">{{ offset }} ms</span>. Negative = audio starts first, Positive = audio delayed.)
    </div>
  </div>
</template> 
