export function useTrimmedAudioUrl() {
  const trimmedStudioUrl = ref('')
  const trimmedStudioFile = ref(null)
  const trimmedStudioDurationMs = ref(0)

  function revoke() {
    if (trimmedStudioUrl.value?.startsWith('blob:')) {
      URL.revokeObjectURL(trimmedStudioUrl.value)
    }
    trimmedStudioUrl.value = ''
    trimmedStudioFile.value = null
    trimmedStudioDurationMs.value = 0
  }

  async function buildFromFile(file, startMs, endMs) {
    revoke()
    if (!file || endMs <= startMs) return ''

    const formData = new FormData()
    formData.append('audio', file)
    formData.append('startMs', String(startMs))
    formData.append('endMs', String(endMs))

    const response = await fetch('/api/trim-audio', { method: 'POST', body: formData })
    const contentType = response.headers.get('content-type') || ''

    if (!response.ok || !contentType.includes('audio')) {
      let message = 'Failed to trim studio audio.'
      try {
        const data = await response.json()
        message = data.message || message
      } catch {
        message = (await response.text()) || message
      }
      throw new Error(message)
    }

    const blob = await response.blob()
    if (!blob.size) throw new Error('Trimmed audio returned empty data.')

    const durationMs = Number(response.headers.get('X-Trim-Duration-Ms')) || (endMs - startMs)
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'studio'
    trimmedStudioFile.value = new File([blob], `${baseName}-trimmed.wav`, { type: 'audio/wav' })
    trimmedStudioUrl.value = URL.createObjectURL(blob)
    trimmedStudioDurationMs.value = durationMs
    return trimmedStudioUrl.value
  }

  onBeforeUnmount(revoke)

  return {
    trimmedStudioUrl,
    trimmedStudioFile,
    trimmedStudioDurationMs,
    buildFromFile,
    revoke,
  }
}