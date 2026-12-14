/**
 * GET /api/session/[id]/camera-audio
 * Streams the pre-extracted camera audio WAV (used by the guide waveform).
 * Returns 202 if extraction is still in progress, 404 if session missing.
 */
import { readMeta } from '../../../utils/sessionStore.js'
import { createReadStream, statSync, existsSync } from 'fs'

export default defineEventHandler(async (event) => {
  const sessionId = getRouterParam(event, 'id')
  const meta = await readMeta(sessionId)

  if (!meta) {
    setResponseStatus(event, 404)
    return 'Session not found.'
  }

  // Extraction runs in background — may not be ready yet
  if (!existsSync(meta.cameraAudioPath)) {
    setResponseStatus(event, 202)
    return { status: 'extracting', message: 'Camera audio is still being extracted.' }
  }

  const stat = statSync(meta.cameraAudioPath)
  const fileSize = stat.size

  const range = getHeader(event, 'range')
  if (range) {
    const [startStr, endStr] = range.replace('bytes=', '').split('-')
    const start = parseInt(startStr, 10)
    const end = endStr ? parseInt(endStr, 10) : fileSize - 1
    const chunkSize = end - start + 1

    setResponseStatus(event, 206)
    setResponseHeaders(event, {
      'Content-Range': `bytes ${start}-${end}/${fileSize}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': String(chunkSize),
      'Content-Type': 'audio/wav',
    })
    return sendStream(event, createReadStream(meta.cameraAudioPath, { start, end }))
  }

  setResponseHeaders(event, {
    'Content-Length': String(fileSize),
    'Content-Type': 'audio/wav',
    'Accept-Ranges': 'bytes',
  })
  return sendStream(event, createReadStream(meta.cameraAudioPath))
})
