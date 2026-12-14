import { readFile } from 'fs/promises'
import { join } from 'path'
import { tmpdir } from 'os'
import { randomUUID } from 'crypto'
import { probeMedia, trimVideoSegment } from '../utils/media.js'
import { parseMultiUpload } from '../utils/multerUpload.js'
import { cleanupPaths } from '../utils/tempFiles.js'
import { SyncErrorCodes } from '../utils/syncErrors.js'

export default defineEventHandler(async (event) => {
  let video
  let fields = {}
  const tempPaths = []

  try {
    const upload = await parseMultiUpload(event, [{ name: 'video', maxCount: 1 }])
    video = upload.files.video
    fields = upload.fields
  } catch (err) {
    setResponseStatus(event, 413)
    return {
      success: false,
      error: SyncErrorCodes.EXTRACT_FAILED,
      message: err.code === 'LIMIT_FILE_SIZE'
        ? 'Video file is too large. Maximum size is 500MB.'
        : 'Failed to read uploaded video.',
      debug: { detail: err.message },
    }
  }

  if (!video) {
    setResponseStatus(event, 400)
    return {
      success: false,
      error: SyncErrorCodes.MISSING_FILES,
      message: 'Missing video file.',
    }
  }

  tempPaths.push(video.path)

  const startMs = Math.max(0, Number(fields.startMs) || 0)
  const endMs = Math.max(0, Number(fields.endMs) || 0)
  const durationMs = endMs - startMs

  if (durationMs < 3000) {
    setResponseStatus(event, 422)
    return {
      success: false,
      error: SyncErrorCodes.ALIGNMENT_FAILED,
      message: 'Trimmed video must be at least 3 seconds long.',
    }
  }

  const outputPath = join(tmpdir(), `autoreel-trimmed-video-${randomUUID()}.mp4`)
  tempPaths.push(outputPath)

  try {
    let metadata
    try {
      metadata = await probeMedia(video.path)
    } catch (err) {
      setResponseStatus(event, 422)
      return {
        success: false,
        error: SyncErrorCodes.EXTRACT_FAILED,
        message: 'Could not inspect the uploaded video.',
        debug: { detail: err.message },
      }
    }

    const fullDurationMs = Math.round(Number(metadata?.format?.duration || 0) * 1000)
    if (endMs > fullDurationMs + 500) {
      setResponseStatus(event, 422)
      return {
        success: false,
        error: SyncErrorCodes.ALIGNMENT_FAILED,
        message: 'Trim end exceeds video duration.',
      }
    }

    await trimVideoSegment(video.path, outputPath, {
      startSec: startMs / 1000,
      durationSec: durationMs / 1000,
    })

    const data = await readFile(outputPath)

    setHeader(event, 'Content-Type', 'video/mp4')
    setHeader(event, 'Content-Disposition', 'attachment; filename="trimmed-take.mp4"')
    setHeader(event, 'X-Trim-Start-Ms', String(startMs))
    setHeader(event, 'X-Trim-Duration-Ms', String(durationMs))
    return data
  } catch (err) {
    setResponseStatus(event, 500)
    return {
      success: false,
      error: SyncErrorCodes.EXTRACT_FAILED,
      message: err.message || 'Video trim failed.',
    }
  } finally {
    await cleanupPaths(tempPaths)
  }
})