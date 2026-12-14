/**
 * GET /api/session/[id]/audio
 * Streams the session's studio audio file. Used by PlaybackWaveform.
 */
import { readMeta } from '../../../utils/sessionStore.js'
import { createReadStream, statSync, existsSync } from 'fs'
import { extname } from 'path'

const MIME = {
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.aac': 'audio/aac',
  '.m4a': 'audio/mp4',
  '.ogg': 'audio/ogg',
  '.flac': 'audio/flac',
}

export default defineEventHandler(async (event) => {
  const sessionId = getRouterParam(event, 'id')
  const meta = await readMeta(sessionId)

  if (!meta || !existsSync(meta.audioPath)) {
    setResponseStatus(event, 404)
    return 'Session audio not found.'
  }

  const ext = extname(meta.audioPath).toLowerCase()
  const mimeType = MIME[ext] || 'audio/mpeg'
  const stat = statSync(meta.audioPath)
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
      'Content-Type': mimeType,
    })
    return sendStream(event, createReadStream(meta.audioPath, { start, end }))
  }

  setResponseHeaders(event, {
    'Content-Length': String(fileSize),
    'Content-Type': mimeType,
    'Accept-Ranges': 'bytes',
  })
  return sendStream(event, createReadStream(meta.audioPath))
})
