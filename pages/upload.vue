<script setup>
import { ref } from 'vue'
import UploadPanel from '~/components/UploadPanel.vue'
import PreviewPlayer from '~/components/PreviewPlayer.vue'
import ExportButton from '~/components/ExportButton.vue'
import DualWaveformSync from '~/components/DualWaveformSync.vue'

const videoFile = ref(null)
const audioFile = ref(null)
const videoAudioUrl = ref('')
const offset = ref(0)
const exportedUrl = ref('')
const trimStart = ref(0)
const trimEnd = ref(0)

// Editor specific properties
const activeTab = ref('sync') // 'sync', 'style', 'export'
const cropMode = ref('fill') // 'fill', 'fit'
const stylePreset = ref('original') // 'original', 'warm', 'cinematic', 'lofi'
const showSafeZones = ref(true)

const autoSyncLoading = ref(false)
const autoSyncError = ref('')

const handleVideoSelected = async (file) => {
  videoFile.value = file
  videoAudioUrl.value = ''
  if (file) {
    const formData = new FormData()
    formData.append('video', file)
    const response = await fetch('/api/extract-audio', {
      method: 'POST',
      body: formData
    })
    if (response.ok) {
      const audioBlob = await response.blob()
      videoAudioUrl.value = URL.createObjectURL(audioBlob)
    } else {
      alert('Failed to extract audio from video')
    }
  }
}

const handleAudioSelected = (file) => {
  audioFile.value = file
}

const handleOffsetUpdate = (val) => {
  offset.value = val
}

const handleExportDone = (url) => {
  exportedUrl.value = url
}

const clearWorkspace = () => {
  videoFile.value = null
  audioFile.value = null
  videoAudioUrl.value = ''
  offset.value = 0
  exportedUrl.value = ''
  trimStart.value = 0
  trimEnd.value = 0
  activeTab.value = 'sync'
  cropMode.value = 'fill'
  stylePreset.value = 'original'
}

const handleAutoSync = async () => {
  if (!videoFile.value || !audioFile.value) return
  autoSyncLoading.value = true
  autoSyncError.value = ''
  try {
    const formData = new FormData()
    formData.append('video', videoFile.value)
    formData.append('audio', audioFile.value)
    const response = await fetch('/api/auto-sync', {
      method: 'POST',
      body: formData
    })
    if (!response.ok) throw new Error(await response.text())
    const data = await response.json()
    offset.value = data.offset
  } catch (e) {
    autoSyncError.value = e.message || 'Auto sync failed.'
  } finally {
    autoSyncLoading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-black text-zinc-100 py-12 relative selection:bg-lime-400 selection:text-black">
    <!-- Background accents -->
    <div class="absolute top-0 right-0 w-[500px] h-[500px] bg-lime-500/5 rounded-full blur-[120px] pointer-events-none"></div>

    <div class="container mx-auto px-6 max-w-6xl space-y-8">
      
      <!-- Studio Header -->
      <div class="flex items-center justify-between border-b border-zinc-900 pb-6">
        <div class="flex items-center gap-3">
          <NuxtLink to="/" class="text-zinc-500 hover:text-zinc-300 transition-colors">
            <Icon name="lucide:chevron-left" class="w-5 h-5" />
          </NuxtLink>
          <div>
            <h1 class="text-2xl font-black text-white flex items-center gap-2">
              <Icon name="lucide:layers" class="w-6 h-6 text-lime-400" />
              AutoReel Studio
            </h1>
            <p class="text-xs text-zinc-500 font-medium">Musician-first short form timeline sync</p>
          </div>
        </div>

        <button
          v-if="videoFile || audioFile"
          @click="clearWorkspace"
          class="text-xs text-zinc-400 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-3.5 py-2 rounded-xl transition-all"
        >
          Reset Studio
        </button>
      </div>

      <!-- Upload Screen (If files are missing) -->
      <div v-if="!videoFile || !audioFile" class="max-w-3xl mx-auto py-8">
        <div class="text-center space-y-3 mb-10">
          <h2 class="text-3xl font-black text-white">Upload Your Media</h2>
          <p class="text-sm text-zinc-400 max-w-md mx-auto">
            Provide the phone performance video and the final high-quality audio file from your DAW.
          </p>
        </div>
        <UploadPanel
          @video-selected="handleVideoSelected"
          @audio-selected="handleAudioSelected"
        />
      </div>

      <!-- Studio Editor Workspace (Both files loaded) -->
      <div v-else class="grid lg:grid-cols-12 gap-8 items-start">
        
        <!-- Left Column: Unified Synced Preview Player -->
        <div class="lg:col-span-6 space-y-6">
          <PreviewPlayer
            :videoFile="videoFile"
            :audioFile="audioFile"
            :offset="offset"
            :trimStart="trimStart"
            :trimEnd="trimEnd"
            :show-safe-zones="showSafeZones"
            :crop-mode="cropMode"
          />
        </div>

        <!-- Right Column: Control Console Tabs -->
        <div class="lg:col-span-6 space-y-6 bg-zinc-900/40 border border-zinc-900 rounded-3xl p-6 backdrop-blur-md">
          <!-- Tab Navigation -->
          <div class="flex border-b border-zinc-900 pb-3 gap-2">
            <button
              @click="activeTab = 'sync'"
              class="flex-1 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all"
              :class="activeTab === 'sync' ? 'bg-zinc-900 border border-zinc-800 text-lime-400' : 'text-zinc-500 hover:text-zinc-300'"
            >
              1. Timing & Sync
            </button>
            <button
              @click="activeTab = 'style'"
              class="flex-1 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all"
              :class="activeTab === 'style' ? 'bg-zinc-900 border border-zinc-800 text-lime-400' : 'text-zinc-500 hover:text-zinc-300'"
            >
              2. Crop & Style
            </button>
            <button
              @click="activeTab = 'export'"
              class="flex-1 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all"
              :class="activeTab === 'export' ? 'bg-zinc-900 border border-zinc-800 text-lime-400' : 'text-zinc-500 hover:text-zinc-300'"
            >
              3. Export Mux
            </button>
          </div>

          <!-- Tab Content 1: Timing & Sync -->
          <div v-if="activeTab === 'sync'" class="space-y-6">
            <!-- Auto sync card -->
            <div class="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 space-y-4">
              <div class="flex items-center justify-between">
                <div>
                  <h4 class="text-sm font-bold text-white">Algorithmic Envelope Lock</h4>
                  <p class="text-[10px] text-zinc-500 mt-0.5">Let AutoReel auto-detect the delay via audio correlation.</p>
                </div>
                <button
                  class="relative group bg-lime-400 hover:bg-lime-300 text-zinc-950 font-bold px-5 py-2.5 rounded-xl text-xs tracking-wider uppercase transition-all shadow-[0_0_20px_rgba(163,230,53,0.15)] hover:shadow-[0_0_20px_rgba(163,230,53,0.3)] active:scale-95 disabled:opacity-50"
                  :disabled="autoSyncLoading"
                  @click="handleAutoSync"
                >
                  <div class="flex items-center gap-1.5">
                    <Icon v-if="autoSyncLoading" name="lucide:loader-2" class="w-3.5 h-3.5 animate-spin" />
                    <Icon v-else name="lucide:wand2" class="w-3.5 h-3.5" />
                    <span>{{ autoSyncLoading ? 'Analyzing...' : 'Auto Sync' }}</span>
                  </div>
                </button>
              </div>

              <!-- Error status -->
              <div v-if="autoSyncError" class="bg-red-950/20 border border-red-900/40 p-2.5 rounded-xl text-red-400 text-[10px] flex items-center gap-1.5">
                <Icon name="lucide:alert-circle" class="w-4 h-4 shrink-0 text-red-500" />
                <span>{{ autoSyncError }}</span>
              </div>
            </div>

            <!-- Waveform manual workspace -->
            <DualWaveformSync
              v-if="videoAudioUrl"
              :video-audio-url="videoAudioUrl"
              :studio-audio-file="audioFile"
              :offset="offset"
              :trim-start="trimStart"
              :trim-end="trimEnd"
              @update:offset="handleOffsetUpdate"
            />
          </div>

          <!-- Tab Content 2: Style & Fit -->
          <div v-if="activeTab === 'style'" class="space-y-6">
            <!-- Crop Modes -->
            <div class="space-y-3">
              <label class="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">Social Aspect Ratio Fit</label>
              <div class="grid grid-cols-2 gap-4">
                <button
                  @click="cropMode = 'fill'"
                  class="bg-zinc-950 border border-zinc-900 p-4 rounded-2xl text-left transition-all hover:border-lime-500/50"
                  :class="{ 'border-lime-400 bg-lime-950/5 ring-1 ring-lime-900/50': cropMode === 'fill' }"
                >
                  <Icon name="lucide:smartphone" class="w-5 h-5 mb-2 text-lime-400" />
                  <div class="text-xs font-bold text-white">9:16 Vertical Fill</div>
                  <div class="text-[9px] text-zinc-500 mt-0.5">Crops edges to cover full screen.</div>
                </button>
                <button
                  @click="cropMode = 'fit'"
                  class="bg-zinc-950 border border-zinc-900 p-4 rounded-2xl text-left transition-all hover:border-lime-500/50"
                  :class="{ 'border-lime-400 bg-lime-950/5 ring-1 ring-lime-900/50': cropMode === 'fit' }"
                >
                  <Icon name="lucide:aspect-ratio" class="w-5 h-5 mb-2 text-zinc-400" />
                  <div class="text-xs font-bold text-white">Letterbox Fit</div>
                  <div class="text-[9px] text-zinc-500 mt-0.5">Preserves original horizontal composition.</div>
                </button>
              </div>
            </div>

            <!-- Color Presets -->
            <div class="space-y-3">
              <label class="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">Visual Color Grade Preset</label>
              <div class="grid grid-cols-2 gap-3">
                <button
                  @click="stylePreset = 'original'"
                  class="bg-zinc-950 border p-3 rounded-xl text-left text-xs font-bold transition-all"
                  :class="stylePreset === 'original' ? 'border-lime-400 text-lime-400 bg-lime-950/5' : 'border-zinc-900 text-zinc-400 hover:text-zinc-200'"
                >
                  Original Video Tone
                </button>
                <button
                  @click="stylePreset = 'warm'"
                  class="bg-zinc-950 border p-3 rounded-xl text-left text-xs font-bold transition-all"
                  :class="stylePreset === 'warm' ? 'border-lime-400 text-lime-400 bg-lime-950/5' : 'border-zinc-900 text-zinc-400 hover:text-zinc-200'"
                >
                  ☀️ Warm Acoustic
                </button>
                <button
                  @click="stylePreset = 'cinematic'"
                  class="bg-zinc-950 border p-3 rounded-xl text-left text-xs font-bold transition-all"
                  :class="stylePreset === 'cinematic' ? 'border-lime-400 text-lime-400 bg-lime-950/5' : 'border-zinc-900 text-zinc-400 hover:text-zinc-200'"
                >
                  🎬 Cinematic Slate
                </button>
                <button
                  @click="stylePreset = 'lofi'"
                  class="bg-zinc-950 border p-3 rounded-xl text-left text-xs font-bold transition-all"
                  :class="stylePreset === 'lofi' ? 'border-lime-400 text-lime-400 bg-lime-950/5' : 'border-zinc-900 text-zinc-400 hover:text-zinc-200'"
                >
                  📻 Lo-fi Vintage
                </button>
              </div>
            </div>

            <!-- Safe zones checklist option -->
            <div class="flex items-center gap-3 bg-zinc-950 border border-zinc-900 p-4 rounded-xl">
              <input
                id="safe-guides"
                type="checkbox"
                v-model="showSafeZones"
                class="w-4 h-4 rounded text-lime-500 bg-zinc-900 border-zinc-800 focus:ring-lime-500 focus:ring-offset-black"
              >
              <label for="safe-guides" class="text-xs font-semibold text-zinc-300 cursor-pointer select-none">
                Show Instagram/TikTok UI Safe Guides
              </label>
            </div>
          </div>

          <!-- Tab Content 3: Export Mux -->
          <div v-if="activeTab === 'export'" class="space-y-6">
            <div class="bg-zinc-950 border border-zinc-900 p-5 rounded-2xl space-y-4">
              <h4 class="text-sm font-bold text-white">Studio Mux Queue</h4>
              <p class="text-xs text-zinc-400 leading-normal">
                Click below to process and combine the audio track with the video stream on the server. If style presets are active, FFmpeg will re-encode the stream.
              </p>

              <!-- Diagnostic warnings inside export tab for confirmation -->
              <div v-if="offset === 0" class="flex items-center gap-2 text-[10px] text-zinc-500 bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800">
                <Icon name="lucide:info" class="w-3.5 h-3.5" />
                <span>Notice: Current delay offset is 0ms. Double-check synchronization in the timing tab.</span>
              </div>
            </div>

            <ExportButton
              :videoFile="videoFile"
              :audioFile="audioFile"
              :offset="offset"
              :trimStart="trimStart"
              :trimEnd="trimEnd"
              :cropMode="cropMode"
              :stylePreset="stylePreset"
              @done="handleExportDone"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
 
