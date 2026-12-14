/**
 * GET /api/session/[id]/video
 * Streams the session's video file. Used by PreviewPlayer after session restore.
 */
import { readMeta } from '../../../utils/sessionStore.js'
import { createReadStream, statSync, existsSync } from 'fs'
import { extname } from 'path'

const MIME = {
  '.mp4': 'video/mp4',
  '.mov': 'video/quicktime',
  '.avi': 'video/x-msvideo',
  '.mkv': 'video/x-matroska',
  '.webm': 'video/webm',
}

export default defineEventHandler(async (event) => {
  const sessionId = getRouterParam(event, 'id')
  const meta = await readMeta(sessionId)

  if (!meta || (!existsSync(meta.videoPath) && !existsSync(meta.previewVideoPath || ''))) {
    setResponseStatus(event, 404)
    return 'Session video not found.'
  }

  // Use web-optimized preview MP4 if available, otherwise original video
  const videoFileToStream = (meta.previewVideoPath && existsSync(meta.previewVideoPath))
    ? meta.previewVideoPath
    : meta.videoPath

  const ext = extname(videoFileToStream).toLowerCase()
  // Note: HTML5 <video> in Chrome/Firefox requires 'video/mp4' (not 'video/quicktime') to play .mov files natively
  const mimeType = (ext === '.mov' || ext === '.m4v') ? 'video/mp4' : (MIME[ext] || 'video/mp4')
  const stat = statSync(videoFileToStream)
  const fileSize = stat.size

  // Support HTTP Range requests so the video player can seek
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

    return sendStream(event, createReadStream(videoFileToStream, { start, end }))
  }

  setResponseHeaders(event, {
    'Content-Length': String(fileSize),
    'Content-Type': mimeType,
    'Accept-Ranges': 'bytes',
  })
  return sendStream(event, createReadStream(videoFileToStream))
})
