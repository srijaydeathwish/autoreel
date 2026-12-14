/**
 * useSession
 *
 * Client-side composable for server-side session management.
 * Replaces useSessionPersistence (IndexedDB approach).
 *
 * Session ID is stored in a cookie set by the server, and also kept in
 * a reactive ref so it's immediately available without a cookie parse on
 * every access.
 */

const COOKIE_NAME = 'autoreel-sid'

function getCookieValue(name) {
  if (typeof document === 'undefined') return null
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`))
  return match ? decodeURIComponent(match[1]) : null
}

function clearCookie(name) {
  if (typeof document === 'undefined') return
  document.cookie = `${name}=; Max-Age=0; path=/`
}

export function useSession() {
  const sessionId = ref(getCookieValue(COOKIE_NAME))
  const uploading  = ref(false)
  const uploadError = ref('')

  // ── Create session (upload files once) ───────────────────────────────────────
  async function createSession({ videoFile, audioFile }) {
    uploading.value  = true
    uploadError.value = ''

    try {
      const formData = new FormData()
      formData.append('video', videoFile)
      formData.append('audio', audioFile)

      const res = await fetch('/api/session/create', { method: 'POST', body: formData })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || `Upload failed (${res.status})`)
      }

      const data = await res.json()
      sessionId.value = data.sessionId
      return data // { sessionId, videoName, audioName, effectiveOffset, isAutoSynced }
    } catch (err) {
      uploadError.value = err.message
      return null
    } finally {
      uploading.value = false
    }
  }

  // ── Restore session from cookie ───────────────────────────────────────────────
  async function restoreSession() {
    const sid = getCookieValue(COOKIE_NAME)
    if (!sid) return null

    try {
      const res = await fetch(`/api/session/${sid}`)
      if (!res.ok) {
        // Cookie exists but session is gone/expired — clear cookie
        clearCookie(COOKIE_NAME)
        sessionId.value = null
        return null
      }
      const data = await res.json()
      sessionId.value = data.sessionId
      return data
    } catch {
      return null
    }
  }

  // ── Update session metadata ───────────────────────────────────────────────────
  async function updateSession(patch) {
    const sid = sessionId.value
    if (!sid) return
    try {
      await fetch(`/api/session/${sid}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      })
    } catch {}
  }

  // ── Delete session ────────────────────────────────────────────────────────────
  async function deleteSession() {
    const sid = sessionId.value
    if (sid) {
      await fetch(`/api/session/${sid}`, { method: 'DELETE' }).catch(() => {})
    }
    clearCookie(COOKIE_NAME)
    sessionId.value = null
  }

  // ── Convenience URL builders ──────────────────────────────────────────────────
  const videoUrl       = computed(() => sessionId.value ? `/api/session/${sessionId.value}/video`        : '')
  const audioUrl       = computed(() => sessionId.value ? `/api/session/${sessionId.value}/audio`        : '')
  const cameraAudioUrl = computed(() => sessionId.value ? `/api/session/${sessionId.value}/camera-audio` : '')

  // ── Fast synchronous check ────────────────────────────────────────────────────
  function hasSession() {
    return !!getCookieValue(COOKIE_NAME)
  }

  return {
    sessionId,
    uploading,
    uploadError,
    createSession,
    restoreSession,
    updateSession,
    deleteSession,
    hasSession,
    videoUrl,
    audioUrl,
    cameraAudioUrl,
  }
}
