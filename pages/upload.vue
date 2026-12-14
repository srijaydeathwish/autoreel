<script setup>
definePageMeta({ ssr: false })
/**
 * AutoReel Studio — 3-state workflow:
 *   'upload'  → user picks video + audio
 *   'syncing' → server-side auto-sync runs
 *   'editor'  → studio editor with trim, preview, export
 *
 * Session persistence is now entirely server-side.
 * A cookie (autoreel-sid) identifies the session — refresh returns to editor.
 */
import UploadStep from '~/components/UploadStep.vue'
import SyncingStep from '~/components/SyncingStep.vue'
import StudioEditor from '~/components/StudioEditor.vue'

useHead({ title: 'AutoReel Studio — Sync Your Studio Audio' })

const { createSession, restoreSession, updateSession, deleteSession, hasSession,
        sessionId, uploading, uploadError } = useSession()
const { loading: syncLoading, error: syncError, reset: resetSync, runAutoSync } = useAutoSync()

// ── Core state ────────────────────────────────────────────────────────────────
const mounted         = ref(false)
const state           = ref('upload') // 'upload' | 'syncing' | 'editor'
const videoName       = ref('')
const audioName       = ref('')
const effectiveOffset = ref(0)
const isAutoSynced    = ref(false)

// ── Restore session on mount ──────────────────────────────────────────────────
// State is resolved BEFORE mounted=true — first paint is always the correct view.
onMounted(async () => {
  if (hasSession()) {
    const session = await restoreSession()
    if (session) {
      videoName.value       = session.videoName
      audioName.value       = session.audioName
      effectiveOffset.value = session.effectiveOffset
      isAutoSynced.value    = session.isAutoSynced
      state.value           = 'editor'
    }
    // If session is gone/expired, state stays 'upload'
  }
  mounted.value = true
})

// ── Upload → Syncing ──────────────────────────────────────────────────────────
async function onFilesReady({ videoFile, audioFile }) {
  // Upload files to server, get session ID back
  const session = await createSession({ videoFile, audioFile })
  if (!session) return // upload failed — uploadError is set by composable

  videoName.value = session.videoName
  audioName.value = session.audioName
  state.value = 'syncing'
  await runSync()
}

async function runSync() {
  resetSync()
  isAutoSynced.value = false
  const result = await runAutoSync(sessionId.value)
  if (result?.offsetMs != null && !syncError.value) {
    effectiveOffset.value = result.offsetMs
    isAutoSynced.value    = true
  }
  // Server already persisted offset via auto-sync endpoint
  state.value = 'editor'
}

function onSyncRetry() { state.value = 'syncing'; runSync() }

function onSyncSkip() {
  effectiveOffset.value = 0
  isAutoSynced.value    = false
  state.value           = 'editor'
  updateSession({ effectiveOffset: 0, isAutoSynced: false, state: 'editor' })
}

// ── Offset changes from editor ────────────────────────────────────────────────
function onOffsetChange(newOffset) {
  effectiveOffset.value = newOffset
  updateSession({ effectiveOffset: newOffset, isAutoSynced: isAutoSynced.value })
}

// ── Reset ─────────────────────────────────────────────────────────────────────
async function reset() {
  await deleteSession()
  resetSync()
  videoName.value       = ''
  audioName.value       = ''
  effectiveOffset.value = 0
  isAutoSynced.value    = false
  state.value           = 'upload'
}
</script>

<template>
  <div class="min-h-screen bg-[#FAFAFA] text-zinc-900 font-sans selection:bg-zinc-950 selection:text-white">

    <!-- Nothing renders until onMounted resolves the correct state -->
    <template v-if="!mounted" />

    <template v-else>
      <Transition name="fade" mode="out-in">

        <!-- State: Upload -->
        <UploadStep
          v-if="state === 'upload'"
          key="upload"
          :uploading="uploading"
          :upload-error="uploadError"
          @ready="onFilesReady"
        />

        <!-- State: Syncing -->
        <SyncingStep
          v-else-if="state === 'syncing'"
          key="syncing"
          :loading="syncLoading"
          :error="syncError"
          :offset-result="effectiveOffset"
          @retry="onSyncRetry"
          @skip="onSyncSkip"
        />

        <!-- State: Editor -->
        <StudioEditor
          v-else-if="state === 'editor'"
          key="editor"
          :session-id="sessionId"
          :video-name="videoName"
          :audio-name="audioName"
          :initial-offset="effectiveOffset"
          :is-auto-synced="isAutoSynced"
          @reset="reset"
          @update:effective-offset="onOffsetChange"
        />

      </Transition>
    </template>

  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>