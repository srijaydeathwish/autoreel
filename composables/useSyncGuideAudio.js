export async function extractSyncGuideToUrl(videoFile, options = {}) {
  const { startMs = 0, endMs = 0 } = options
  const formData = new FormData()
  formData.append('video', videoFile)
  formData.append('syncMode', '1')
  formData.append('fullDuration', '1')
  if (endMs > startMs) {
    formData.append('videoStartMs', String(startMs))
    formData.append('videoEndMs', String(endMs))
  }

  const response = await fetch('/api/extract-audio', { method: 'POST', body: formData })
  const contentType = response.headers.get('content-type') || ''

  if (!response.ok || !contentType.includes('audio')) {
    let message = 'Failed to extract sync guide audio.'
    try {
      const data = await response.json()
      message = data.message || message
    } catch {
      message = (await response.text()) || message
    }
    throw new Error(message)
  }

  const blob = await response.blob()
  if (!blob.size) throw new Error('Sync guide audio returned empty data.')
  return URL.createObjectURL(blob)
}