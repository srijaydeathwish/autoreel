import { readFile } from 'fs/promises'
import { join } from 'path'
import { tmpdir } from 'os'
import { randomUUID } from 'crypto'
import { normalizeAudioToWav, probeMedia, SYNC_AUDIO_FILTERS, SYNC_WAVEFORM_SAMPLE_RATE } from '../utils/media.js'
import { parseMultiUpload } from '../utils/multerUpload.js'
import { cleanupPaths } from '../utils/tempFiles.js'
import { SyncErrorCodes } from '../utils/syncErrors.js'

export default defineEventHandler(async (event) => {
  let audio
  let fields = {}
  const tempPaths = []

  try {
    const upload = await parseMultiUpload(event, [{ name: 'audio', maxCount: 1 }])
    audio = upload.files.audio
    fields = upload.fields
  } catch (err) {
    setResponseStatus(event, 413)
    return {
      success: false,
      error: SyncErrorCodes.NORMALIZATION_FAILED,
      message: err.code === 'LIMIT_FILE_SIZE'
        ? 'Audio file is too large.'
        : 'Failed to read uploaded audio.',
      debug: { detail: err.message },
    }
  }

  if (!audio) {
    setResponseStatus(event, 400)
    return {
      success: false,
      error: SyncErrorCodes.MISSING_FILES,
      message: 'Missing audio file.',
    }
  }

  tempPaths.push(audio.path)

  const startMs = Math.max(0, Number(fields.startMs) || 0)
  const endMs = Math.max(0, Number(fields.endMs) || 0)
  const durationMs = endMs - startMs

  if (durationMs < 3000) {
    setResponseStatus(event, 422)
    return {
      success: false,
      error: SyncErrorCodes.ALIGNMENT_FAILED,
      message: 'Trimmed audio must be at least 3 seconds long.',
    }
  }

  const outputPath = join(tmpdir(), `autoreel-trimmed-audio-${randomUUID()}.wav`)
  tempPaths.push(outputPath)

  try {
    let metadata
    try {
      metadata = await probeMedia(audio.path)
    } catch (err) {
      setResponseStatus(event, 422)
      return {
        success: false,
        error: SyncErrorCodes.NORMALIZATION_FAILED,
        message: 'Could not inspect the uploaded audio.',
        debug: { detail: err.message },
      }
    }

    const fullDurationMs = Math.round(Number(metadata?.format?.duration || 0) * 1000)
    if (endMs > fullDurationMs + 500) {
      setResponseStatus(event, 422)
      return {
        success: false,
        error: SyncErrorCodes.ALIGNMENT_FAILED,
        message: 'Trim end exceeds audio duration.',
      }
    }

    await normalizeAudioToWav(audio.path, outputPath, {
      startSec: startMs / 1000,
      durationSec: durationMs / 1000,
      maxDurationSec: null,
      sampleRate: SYNC_WAVEFORM_SAMPLE_RATE,
      audioFilters: SYNC_AUDIO_FILTERS,
    })

    const data = await readFile(outputPath)

    setHeader(event, 'Content-Type', 'audio/wav')
    setHeader(event, 'Content-Disposition', 'attachment; filename="trimmed-studio.wav"')
    setHeader(event, 'X-Trim-Duration-Ms', String(durationMs))
    setHeader(event, 'X-Audio-Sample-Rate', String(SYNC_WAVEFORM_SAMPLE_RATE))
    return data
  } catch (err) {
    setResponseStatus(event, 500)
    return {
      success: false,
      error: SyncErrorCodes.NORMALIZATION_FAILED,
      message: err.message || 'Audio trim failed.',
    }
  } finally {
    await cleanupPaths(tempPaths)
  }
})