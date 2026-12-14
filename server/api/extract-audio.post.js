import { readFile } from 'fs/promises'
import { join } from 'path'
import { tmpdir } from 'os'
import { randomUUID } from 'crypto'
import {
  extractGuideAudioFromVideo,
  extractSyncGuideAudioFromVideo,
  hasAudioStream,
  probeMedia,
  PREVIEW_MAX_DURATION_SEC,
  SYNC_WAVEFORM_SAMPLE_RATE,
} from '../utils/media.js'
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

  const outputPath = join(tmpdir(), `autoreel-guide-preview-${randomUUID()}.wav`)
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

    if (!hasAudioStream(metadata)) {
      setResponseStatus(event, 422)
      return {
        success: false,
        error: SyncErrorCodes.NO_AUDIO_STREAM,
        message: 'This video has no readable audio stream.',
        debug: {
          durationSec: Number(metadata?.format?.duration || 0),
        },
      }
    }

    const fullDuration = fields.fullDuration === 'true' || fields.fullDuration === '1'
    const syncMode = fields.syncMode === 'true' || fields.syncMode === '1'
    const videoStartMs = Math.max(0, Number(fields.videoStartMs) || 0)
    const videoEndMs = Math.max(0, Number(fields.videoEndMs) || 0)
    const hasTrim = videoEndMs > videoStartMs
    const maxDurationSec = fullDuration ? 600 : PREVIEW_MAX_DURATION_SEC

    const extractFn = syncMode ? extractSyncGuideAudioFromVideo : extractGuideAudioFromVideo
    const extractOpts = syncMode
      ? {
          maxDurationSec: hasTrim ? null : maxDurationSec,
          startSec: hasTrim ? videoStartMs / 1000 : 0,
          durationSec: hasTrim ? (videoEndMs - videoStartMs) / 1000 : null,
        }
      : {
          maxDurationSec: hasTrim ? null : maxDurationSec,
          startSec: hasTrim ? videoStartMs / 1000 : 0,
          durationSec: hasTrim ? (videoEndMs - videoStartMs) / 1000 : null,
        }

    try {
      await extractFn(video.path, outputPath, extractOpts)
    } catch (err) {
      setResponseStatus(event, 422)
      return {
        success: false,
        error: SyncErrorCodes.EXTRACT_FAILED,
        message: 'Failed to extract guide audio from the video.',
        debug: { detail: err.message },
      }
    }

    const data = await readFile(outputPath)

    setHeader(event, 'Content-Type', 'audio/wav')
    setHeader(event, 'Content-Disposition', 'attachment; filename="video-audio.wav"')
    setHeader(event, 'X-Guide-Duration-Cap', String(PREVIEW_MAX_DURATION_SEC))
    if (syncMode) {
      setHeader(event, 'X-Audio-Sample-Rate', String(SYNC_WAVEFORM_SAMPLE_RATE))
      setHeader(event, 'X-Sync-Mode', '1')
    }
    return data
  } catch (err) {
    setResponseStatus(event, 500)
    return {
      success: false,
      error: SyncErrorCodes.EXTRACT_FAILED,
      message: err.message || 'Guide audio extraction failed.',
    }
  } finally {
    await cleanupPaths(tempPaths)
  }
})