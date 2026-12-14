export function useTrimmedVideo() {
  const trimmedVideoFile = ref(null)
  const trimmedVideoUrl = ref('')
  const trimmedDurationMs = ref(0)

  function revoke() {
    if (trimmedVideoUrl.value?.startsWith('blob:')) {
      URL.revokeObjectURL(trimmedVideoUrl.value)
    }
    trimmedVideoUrl.value = ''
    trimmedVideoFile.value = null
    trimmedDurationMs.value = 0
  }

  async function buildFromFile(file, startMs, endMs) {
    revoke()
    if (!file || endMs <= startMs) return null

    const formData = new FormData()
    formData.append('video', file)
    formData.append('startMs', String(startMs))
    formData.append('endMs', String(endMs))

    const response = await fetch('/api/trim-video', { method: 'POST', body: formData })
    const contentType = response.headers.get('content-type') || ''

    if (!response.ok || !contentType.includes('video')) {
      let message = 'Failed to trim video.'
      try {
        const data = await response.json()
        message = data.message || message
      } catch {
        message = (await response.text()) || message
      }
      throw new Error(message)
    }

    const blob = await response.blob()
    if (!blob.size) throw new Error('Trimmed video returned empty data.')

    const durationMs = Number(response.headers.get('X-Trim-Duration-Ms')) || (endMs - startMs)
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'video'
    trimmedVideoFile.value = new File([blob], `${baseName}-trimmed.mp4`, { type: 'video/mp4' })
    trimmedVideoUrl.value = URL.createObjectURL(blob)
    trimmedDurationMs.value = durationMs

    return trimmedVideoFile.value
  }

  onBeforeUnmount(revoke)

  return { trimmedVideoFile, trimmedVideoUrl, trimmedDurationMs, buildFromFile, revoke }
}