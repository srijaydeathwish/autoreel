<script setup>
/**
 * StudioEditor — Step 3 of 3.
 * Now driven by sessionId — all media is streamed from the server,
 * so session restores on refresh work seamlessly.
 */
import { ref, computed, watch, onMounted } from 'vue'
import PreviewPlayer from './PreviewPlayer.vue'
import EditorTimeline from './EditorTimeline.vue'
import ExportButton from './ExportButton.vue'

const props = defineProps({
  sessionId:     { type: String, required: true },
  videoName:     { type: String, default: '' },
  audioName:     { type: String, default: '' },
  initialOffset: { type: Number, default: 0 },
  isAutoSynced:  { type: Boolean, default: false },
})

const emit = defineEmits(['reset', 'update:effectiveOffset'])

// ── Server-side media URLs ─────────────────────────────────────────────────────
const videoUrl       = computed(() => `/api/session/${props.sessionId}/video`)
const audioUrl       = computed(() => `/api/session/${props.sessionId}/audio`)
const cameraAudioUrl = computed(() => `/api/session/${props.sessionId}/camera-audio`)

// ── State ──────────────────────────────────────────────────────────────────────
const effectiveOffset = ref(props.initialOffset)
const trimInMs  = ref(0)
const trimOutMs = ref(0) // 0 = full duration

const masterTimeMs  = ref(0)
const masterPlaying = ref(false)
const videoDurationMs = ref(0)

const editorTimelineRef = ref(null)
const previewPlayerRef  = ref(null)
const showExportModal   = ref(false)
const showCloseConfirmModal = ref(false)
const cropMode   = ref('fit')
const playerSize = ref('M') // 'S' | 'M' | 'L'

function onConfirmClose() {
  showCloseConfirmModal.value = false
  emit('reset')
}

watch(() => props.initialOffset, (v) => { effectiveOffset.value = v })

// Bubble offset changes to parent (for session persistence)
watch(effectiveOffset, (v) => emit('update:effectiveOffset', v))

// Player height mapping
const playerHeightClass = computed(() => {
  switch (playerSize.value) {
    case 'S': return 'h-[280px]'
    case 'L': return 'h-[520px]'
    case 'M':
    default:  return 'h-[400px]'
  }
})

// ── Timeline / preview sync ───────────────────────────────────────────────────
function onTimeupdate(ms) { masterTimeMs.value = ms }
function onDuration(ms)   { videoDurationMs.value = ms }

function onSeekRequest(ms) {
  masterTimeMs.value = ms
  previewPlayerRef.value?.seekTo(ms)
}

function onPlay()  { masterPlaying.value = true;  editorTimelineRef.value?.stopSolos() }
function onPause() { masterPlaying.value = false }

// ── Trim display helpers ──────────────────────────────────────────────────────
const effectiveTrimOut = computed(() =>
  trimOutMs.value > 0 ? trimOutMs.value : videoDurationMs.value,
)
const clipDurationSec = computed(() =>
  Math.max(0, (effectiveTrimOut.value - trimInMs.value) / 1000),
)

function formatSec(sec) {
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}
</script>

<template>
  <div class="min-h-screen bg-[#FAFAFA] text-zinc-900 flex flex-col relative font-sans">

    <!-- ── Top bar ───────────────────────────────────────────────────────── -->
    <div class="flex items-center justify-between gap-2 px-3 sm:px-6 py-2.5 sm:py-3.5 border-b border-zinc-200/80 bg-white/90 backdrop-blur-md sticky top-0 z-40 shadow-xs w-full max-w-full overflow-hidden">
      <div class="flex items-center gap-2 shrink-0">
        <div class="w-7 h-7 rounded-xl bg-zinc-950 flex items-center justify-center text-white shadow-xs">
          <Icon name="lucide:zap" class="w-4 h-4 text-red-500" />
        </div>
        <span class="text-xs sm:text-sm font-black text-zinc-950 tracking-tight">AutoReel</span>
      </div>

      <!-- Offset badge -->
      <div class="flex items-center gap-1.5 text-xs text-zinc-500 hidden md:flex font-medium">
        <span>Sync offset:</span>
        <span class="font-mono font-bold" :class="effectiveOffset === 0 ? 'text-zinc-500' : 'text-red-600'">
          {{ effectiveOffset > 0 ? '+' : '' }}{{ effectiveOffset }} ms
        </span>
      </div>

      <!-- Clip duration -->
      <div v-if="videoDurationMs > 0" class="text-xs text-zinc-500 hidden lg:block font-medium">
        Clip: <span class="font-mono text-zinc-900 font-bold">{{ formatSec(clipDurationSec) }}</span>
      </div>

      <div class="flex items-center gap-1.5 sm:gap-3 shrink-0">

        <!-- Player Size Toggle (desktop only) -->
        <div class="hidden sm:flex items-center gap-1 bg-zinc-100 border border-zinc-200/80 rounded-xl p-1" title="Preview Video Size">
          <span class="text-[10px] text-zinc-500 font-bold uppercase tracking-wider px-1.5 hidden lg:inline">Size:</span>
          <button
            v-for="sz in ['S', 'M', 'L']"
            :key="sz"
            type="button"
            class="text-[10px] font-bold px-2 py-0.5 rounded-lg transition-all"
            :class="playerSize === sz ? 'bg-zinc-950 text-white shadow-xs' : 'text-zinc-500 hover:text-zinc-900'"
            @click="playerSize = sz"
          >{{ sz }}</button>
        </div>

        <!-- Aspect ratio crop mode -->
        <div class="flex items-center gap-0.5 bg-zinc-100 border border-zinc-200/80 rounded-xl p-0.5 sm:p-1">
          <button
            type="button"
            class="text-[9px] sm:text-[10px] font-black px-2 py-0.5 sm:py-1 rounded-lg transition-all uppercase tracking-wider"
            :class="cropMode === 'fill' ? 'bg-zinc-950 text-white shadow-xs' : 'text-zinc-500 hover:text-zinc-900'"
            @click="cropMode = 'fill'"
          >9:16</button>
          <button
            type="button"
            class="text-[9px] sm:text-[10px] font-black px-2 py-0.5 sm:py-1 rounded-lg transition-all uppercase tracking-wider"
            :class="cropMode === 'fit' ? 'bg-zinc-950 text-white shadow-xs' : 'text-zinc-500 hover:text-zinc-900'"
            @click="cropMode = 'fit'"
          >Fit</button>
        </div>

        <button
          type="button"
          class="bg-zinc-100 hover:bg-zinc-200 border border-zinc-200/80 text-zinc-800 hover:text-zinc-950 p-1.5 sm:px-3.5 sm:py-1.5 rounded-full transition-all text-xs font-bold flex items-center gap-1.5 active:scale-95 shadow-xs group"
          title="Close current project and start a new sync"
          @click="showCloseConfirmModal = true"
        >
          <Icon name="lucide:folder-plus" class="w-3.5 h-3.5 text-red-600 group-hover:scale-110 transition-transform" />
          <span class="hidden sm:inline">New Project</span>
        </button>

        <button
          type="button"
          class="bg-zinc-950 hover:bg-red-600 text-white font-black text-[11px] sm:text-xs px-3 sm:px-5 py-1.5 sm:py-2 rounded-full transition-all duration-300 shadow-md hover:shadow-xl hover:scale-105 active:scale-95 flex items-center gap-1.5 sm:gap-2 uppercase tracking-wider shrink-0"
          @click="showExportModal = true"
        >
          <Icon name="lucide:sparkles" class="w-3.5 h-3.5 text-red-400" />
          <span>Export</span>
        </button>
      </div>
    </div>

    <!-- ── Main Workspace ────────────────────────────────────────────────── -->
    <div class="flex-1 flex flex-col p-4 md:p-6 max-w-6xl mx-auto w-full gap-6">

      <!-- Video Canvas -->
      <div class="bg-zinc-950 border border-zinc-200/80 rounded-3xl p-4 flex items-center justify-center relative overflow-hidden transition-all duration-300 shadow-2xl">
        <div class="w-full flex items-center justify-center transition-all duration-300" :class="playerHeightClass">
          <PreviewPlayer
            ref="previewPlayerRef"
            :video-url="videoUrl"
            :audio-url="audioUrl"
            :offset="effectiveOffset"
            :video-trim-start="trimInMs"
            :video-trim-end="trimOutMs"
            :crop-mode="cropMode"
            :show-mock="false"
            :show-info-panel="false"
            @timeupdate="onTimeupdate"
            @duration="onDuration"
            @play="onPlay"
            @pause="onPause"
          />
        </div>
      </div>

      <!-- Timeline View -->
      <div class="w-full">
        <EditorTimeline
          ref="editorTimelineRef"
          :video-audio-url="cameraAudioUrl"
          :studio-audio-url="audioUrl"
          :effective-offset="effectiveOffset"
          :master-time-ms="masterTimeMs"
          :master-playing="masterPlaying"
          :duration-ms="videoDurationMs"
          :trim-in-ms="trimInMs"
          :trim-out-ms="trimOutMs"
          :is-auto-synced="isAutoSynced"
          @update:effective-offset="effectiveOffset = $event"
          @update:master-time-ms="onSeekRequest"
          @update:trim-in-ms="trimInMs = $event"
          @update:trim-out-ms="trimOutMs = $event"
          @solo-play="masterPlaying = false"
          @solo-pause="masterPlaying = false"
        />
      </div>

    </div>

    <!-- ── Export Modal ────────────────────────────────────────────────── -->
    <Transition name="fade">
      <div
        v-if="showExportModal"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/70 backdrop-blur-xs"
        @click.self="showExportModal = false"
      >
        <div class="bg-white border border-zinc-200/80 rounded-3xl p-6 max-w-xl w-full shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200 relative z-10 text-zinc-900">

          <!-- Modal Header -->
          <div class="flex items-center justify-between border-b border-zinc-200/80 pb-4">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-xl bg-zinc-950 text-white flex items-center justify-center">
                <Icon name="lucide:sparkles" class="w-4 h-4 text-red-500" />
              </div>
              <div>
                <h3 class="text-base font-black text-zinc-950">Export Synced Reel</h3>
                <p class="text-xs text-zinc-500 font-medium">Render your final synced audio video reel</p>
              </div>
            </div>
            <button
              type="button"
              class="w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-600 hover:text-zinc-950 flex items-center justify-center transition-colors"
              @click="showExportModal = false"
            >
              <Icon name="lucide:x" class="w-4 h-4" />
            </button>
          </div>

          <!-- Session Summary -->
          <div class="bg-zinc-50 border border-zinc-200/80 rounded-2xl p-4 grid grid-cols-2 gap-3 text-xs">
            <div>
              <p class="text-zinc-500 uppercase tracking-wider text-[9px] font-black">Video File</p>
              <p class="text-zinc-900 font-bold truncate" :title="videoName">{{ videoName }}</p>
            </div>
            <div>
              <p class="text-zinc-500 uppercase tracking-wider text-[9px] font-black">Studio Audio</p>
              <p class="text-zinc-900 font-bold truncate" :title="audioName">{{ audioName }}</p>
            </div>
            <div>
              <p class="text-zinc-500 uppercase tracking-wider text-[9px] font-black">Sync Offset</p>
              <p class="font-mono font-bold" :class="effectiveOffset === 0 ? 'text-zinc-600' : 'text-red-600'">
                {{ effectiveOffset > 0 ? '+' : '' }}{{ effectiveOffset }} ms
              </p>
            </div>
            <div>
              <p class="text-zinc-500 uppercase tracking-wider text-[9px] font-black">Export Clip Duration</p>
              <p class="font-mono text-zinc-900 font-bold">{{ formatSec(clipDurationSec) }}</p>
            </div>
          </div>

          <!-- Export Button -->
          <ExportButton
            :session-id="sessionId"
            :offset="effectiveOffset"
            :video-trim-start="trimInMs"
            :video-trim-end="trimOutMs"
            :crop-mode="cropMode"
            style-preset="original"
          />

        </div>
      </div>
    </Transition>

    <!-- ── Close Project Confirmation Modal ────────────────────────────── -->
    <Transition name="fade">
      <div
        v-if="showCloseConfirmModal"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/70 backdrop-blur-xs"
        @click.self="showCloseConfirmModal = false"
      >
        <div class="bg-white border border-zinc-200/80 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200 relative z-10 text-zinc-900">

          <!-- Header -->
          <div class="flex items-center justify-between border-b border-zinc-200/80 pb-4">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center">
                <Icon name="lucide:folder-x" class="w-4 h-4 text-red-600" />
              </div>
              <div>
                <h3 class="text-base font-black text-zinc-950">Close Project?</h3>
                <p class="text-xs text-zinc-500 font-medium">Start fresh with new media</p>
              </div>
            </div>
            <button
              type="button"
              class="w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-600 hover:text-zinc-950 flex items-center justify-center transition-colors"
              @click="showCloseConfirmModal = false"
            >
              <Icon name="lucide:x" class="w-4 h-4" />
            </button>
          </div>

          <!-- Description -->
          <p class="text-xs text-zinc-600 leading-relaxed font-medium">
            Closing this project will delete the current server session and return you to the upload screen. Unexported timeline edits will be cleared.
          </p>

          <!-- Actions -->
          <div class="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              class="px-4 py-2.5 rounded-xl text-xs font-bold bg-zinc-100 hover:bg-zinc-200 text-zinc-700 transition-colors"
              @click="showCloseConfirmModal = false"
            >
              Cancel
            </button>
            <button
              type="button"
              class="px-5 py-2.5 rounded-xl text-xs font-black bg-red-600 hover:bg-red-500 text-white transition-all shadow-md hover:scale-105 active:scale-95 flex items-center gap-1.5 uppercase tracking-wider"
              @click="onConfirmClose"
            >
              <Icon name="lucide:trash-2" class="w-3.5 h-3.5" />
              Close & Start New
            </button>
          </div>

        </div>
      </div>
    </Transition>

  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
