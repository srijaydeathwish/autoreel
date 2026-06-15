<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  videoFile: File,
  audioFile: File,
  offset: { type: Number, default: 0 }, // ms
  trimStart: { type: Number, default: 0 }, // ms
  trimEnd: { type: Number, default: 0 }, // ms
  showSafeZones: { type: Boolean, default: true },
  cropMode: { type: String, default: 'fill' } // 'fill' or 'fit'
})

const videoRef = ref(null)
const audioRef = ref(null)

const videoUrl = computed(() => (typeof window !== 'undefined' && props.videoFile) ? URL.createObjectURL(props.videoFile) : '')
const audioUrl = computed(() => (typeof window !== 'undefined' && props.audioFile) ? URL.createObjectURL(props.audioFile) : '')

const syncPlayState = () => {
  if (!videoRef.value || !audioRef.value) return
  const isVideoPlaying = !videoRef.value.paused && !videoRef.value.ended
  const offsetSec = props.offset / 1000
  const trimStartSec = props.trimStart / 1000
  const trimEndSec = props.trimEnd / 1000
  const duration = audioRef.value.duration || 0
  
  const targetAudioTimeBase = videoRef.value.currentTime - offsetSec

  if (targetAudioTimeBase < 0) {
    audioRef.value.currentTime = trimStartSec
    if (!audioRef.value.paused) audioRef.value.pause()
  } else {
    const targetAudioTime = targetAudioTimeBase + trimStartSec
    const maxAudioTime = duration - trimEndSec
    
    if (duration > 0 && targetAudioTime > maxAudioTime) {
      if (!audioRef.value.paused) audioRef.value.pause()
    } else {
      if (Math.abs(audioRef.value.currentTime - targetAudioTime) > 0.05) {
        audioRef.value.currentTime = targetAudioTime
      }
      if (isVideoPlaying) {
        if (audioRef.value.paused) {
          audioRef.value.play().catch((err) => {
            console.warn('Audio playback failed or blocked:', err)
          })
        }
      } else {
        if (!audioRef.value.paused) audioRef.value.pause()
      }
    }
  }
}

// Watchers for reactive updates
watch([() => props.offset, () => props.trimStart, () => props.trimEnd], () => {
  syncPlayState()
})

const onPlay = () => syncPlayState()
const onPause = () => {
  if (audioRef.value && !audioRef.value.paused) {
    audioRef.value.pause()
  }
}
const onSeeking = () => syncPlayState()
const onSeeked = () => syncPlayState()
const onTimeUpdate = () => syncPlayState()
const onRateChange = () => {
  if (videoRef.value && audioRef.value) {
    audioRef.value.playbackRate = videoRef.value.playbackRate
  }
}

// Cleanup object URLs to prevent memory leaks
onBeforeUnmount(() => {
  if (videoUrl.value) URL.revokeObjectURL(videoUrl.value)
  if (audioUrl.value) URL.revokeObjectURL(audioUrl.value)
})
</script>

<template>
  <div class="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden backdrop-blur-md">
    <!-- Glowing background accent -->
    <div class="absolute -top-24 -right-24 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

    <div class="flex flex-col md:flex-row gap-8 items-center">
      <!-- Phone Mockup Frame for Vertical Content (16:9 vertical) -->
      <div class="w-full md:w-[280px] shrink-0">
        <div class="relative aspect-[9/16] w-full max-w-[280px] mx-auto bg-black rounded-[40px] border-8 border-zinc-800 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.8)] overflow-hidden ring-1 ring-zinc-700/50">
          <!-- Notch -->
          <div class="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-5 bg-zinc-800 rounded-b-2xl z-30"></div>

          <!-- Main Player Area -->
          <div class="w-full h-full relative flex items-center justify-center">
            <client-only>
              <template v-if="videoFile">
                <video
                  ref="videoRef"
                  :src="videoUrl"
                  muted
                  controls
                  playsinline
                  class="w-full h-full object-cover"
                  :class="{
                    'object-cover': cropMode === 'fill',
                    'object-contain': cropMode === 'fit'
                  }"
                  @play="onPlay"
                  @pause="onPause"
                  @seeking="onSeeking"
                  @seeked="onSeeked"
                  @timeupdate="onTimeUpdate"
                  @ratechange="onRateChange"
                />
              </template>
              <template v-else>
                <div class="w-full h-full flex flex-col items-center justify-center text-zinc-500 gap-3 px-4 text-center">
                  <div class="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400">
                    <Icon name="lucide:video-off" class="w-6 h-6" />
                  </div>
                  <span class="text-sm font-medium">Waiting for video file</span>
                </div>
              </template>
            </client-only>

            <!-- Instagram / TikTok Caption Safe Zones Overlay -->
            <div v-if="showSafeZones && videoFile" class="absolute inset-0 pointer-events-none z-10">
              <!-- Right Sidebar Mock Icons -->
              <div class="absolute right-3 bottom-24 flex flex-col gap-4 items-center">
                <div class="w-9 h-9 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/80">
                  <Icon name="lucide:heart" class="w-4 h-4" />
                </div>
                <div class="w-9 h-9 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/80">
                  <Icon name="lucide:message-circle" class="w-4 h-4" />
                </div>
                <div class="w-9 h-9 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/80">
                  <Icon name="lucide:share-2" class="w-4 h-4" />
                </div>
              </div>
              
              <!-- Bottom Caption Safe Boundary (standard social UI overlay) -->
              <div class="absolute bottom-4 left-4 right-14 bg-black/30 backdrop-blur-[2px] p-3 rounded-xl border border-white/5 text-left">
                <div class="h-2 w-20 bg-white/40 rounded mb-1.5"></div>
                <div class="h-2.5 w-full bg-white/20 rounded"></div>
              </div>

              <!-- Top header overlay -->
              <div class="absolute top-10 inset-x-0 flex justify-between px-6 text-white/60 text-[10px] font-semibold tracking-wider">
                <span>Following</span>
                <span class="text-white border-b-2 border-white pb-1">For You</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Control / Information Deck -->
      <div class="flex-1 space-y-6">
        <div>
          <h3 class="text-xl font-bold text-white mb-2 flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Studio Monitoring
          </h3>
          <p class="text-sm text-zinc-400">
            Playing the phone video with DAW studio audio dynamically synchronized. The native camera audio is muted to prevent echoing.
          </p>
        </div>

        <div class="bg-zinc-950/50 border border-zinc-800/80 rounded-2xl p-5 space-y-4">
          <div class="flex justify-between items-center text-sm">
            <span class="text-zinc-400">Audio Offset:</span>
            <span class="font-mono text-emerald-400 bg-emerald-950/50 border border-emerald-900/50 px-2 py-0.5 rounded text-xs">
              {{ offset }} ms
            </span>
          </div>
          <div class="flex justify-between items-center text-sm">
            <span class="text-zinc-400">Trim Config:</span>
            <span class="font-mono text-zinc-300 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded text-xs">
              Start: {{ trimStart }}ms / End: {{ trimEnd }}ms
            </span>
          </div>
        </div>

        <!-- Hidden audio element for synchronous playback -->
        <audio
          ref="audioRef"
          :src="audioUrl"
          class="hidden"
          preload="auto"
        />

        <div class="text-xs text-zinc-500 leading-relaxed border-t border-zinc-800/80 pt-4">
          <span class="text-zinc-400 font-semibold">Tip:</span> Pause or seek anywhere on the video timeline; the studio audio is programmatically anchored and locks timing immediately.
        </div>
      </div>
    </div>
  </div>
</template>
 
