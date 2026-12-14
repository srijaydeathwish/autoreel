export function useAutoSync() {
  const loading = ref(false)
  const error = ref('')
  const result = ref(null)

  const reset = () => {
    loading.value = false
    error.value = ''
    result.value = null
  }

  const runAutoSync = async (sessionId, trims = {}) => {
    if (!sessionId) {
      error.value = 'No session found.'
      return null
    }

    loading.value = true
    error.value = ''
    result.value = null

    try {
      const response = await fetch('/api/auto-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          videoStartMs:  String(trims.videoStartMs  ?? 0),
          videoEndMs:    String(trims.videoEndMs    ?? 0),
          studioStartMs: String(trims.studioStartMs ?? 0),
          studioEndMs:   String(trims.studioEndMs   ?? 0),
        }),
      })

      const data = await response.json()

      if (!response.ok && response.status !== 200) {
        throw new Error(data.message || 'Auto-sync request failed.')
      }

      result.value = data

      if (!data.success) {
        error.value = data.message || 'Auto-sync could not find a reliable match.'
      }

      return data
    } catch (err) {
      error.value = err.message || 'Auto-sync failed.'
      return null
    } finally {
      loading.value = false
    }
  }

  return { loading, error, result, reset, runAutoSync }
}