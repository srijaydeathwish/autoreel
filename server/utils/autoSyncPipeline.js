import { join } from 'path'
import { tmpdir } from 'os'
import { randomUUID } from 'crypto'
import {
  ANALYSIS_MAX_DURATION_SEC,
  ANALYSIS_SAMPLE_RATE,
  SYNC_AUDIO_FILTERS,
  extractGuideAudioFromVideo,
  hasAudioStream,
  normalizeAudioToWav,
  probeMedia,
  readNormalizedPcm,
} from './media.js'
import { detectAlignmentOffset } from './alignment.js'
import {
  SyncErrorCodes,
  syncErrorResponse,
  syncSuccessResponse,
} from './syncErrors.js'
import { cleanupPaths } from './tempFiles.js'

function parseTrimOptions(trims = {}) {
  const videoStartMs = Math.max(0, Number(trims.videoStartMs) || 0)
  const videoEndMs = Math.max(0, Number(trims.videoEndMs) || 0)
  const studioStartMs = Math.max(0, Number(trims.studioStartMs) || 0)
  const studioEndMs = Math.max(0, Number(trims.studioEndMs) || 0)

  return {
    videoStartMs,
    videoEndMs,
    studioStartMs,
    studioEndMs,
    videoStartSec: videoStartMs / 1000,
    studioStartSec: studioStartMs / 1000,
    videoDurationSec: videoEndMs > videoStartMs ? (videoEndMs - videoStartMs) / 1000 : null,
    studioDurationSec: studioEndMs > studioStartMs ? (studioEndMs - studioStartMs) / 1000 : null,
  }
}

export async function runAutoSyncPipeline({ videoPath, audioPath, trims = {} }) {
  const trim = parseTrimOptions(trims)
  const guideWavPath = join(tmpdir(), `autoreel-guide-${randomUUID()}.wav`)
  const studioWavPath = join(tmpdir(), `autoreel-studio-${randomUUID()}.wav`)
  const tempPaths = [guideWavPath, studioWavPath]

  try {
    let videoMetadata
    try {
      videoMetadata = await probeMedia(videoPath)
    } catch (err) {
      return syncErrorResponse(
        SyncErrorCodes.EXTRACT_FAILED,
        'Could not inspect the uploaded video.',
        { stage: 'ffprobe-video', detail: err.message },
      )
    }

    if (!hasAudioStream(videoMetadata)) {
      return syncErrorResponse(
        SyncErrorCodes.NO_AUDIO_STREAM,
        'This video has no readable audio stream. Auto-sync needs camera audio as a guide.',
        {
          stage: 'ffprobe-video',
          durationSec: Number(videoMetadata?.format?.duration || 0),
        },
      )
    }

    const videoDurationMs = Number(videoMetadata?.format?.duration || 0) * 1000
    if (trim.videoEndMs > 0 && trim.videoEndMs - trim.videoStartMs < 3000) {
      return syncErrorResponse(
        SyncErrorCodes.ALIGNMENT_FAILED,
        'Selected video take must be at least 3 seconds long.',
        { stage: 'trim-validation' },
      )
    }

    try {
      await extractGuideAudioFromVideo(videoPath, guideWavPath, {
        sampleRate: ANALYSIS_SAMPLE_RATE,
        audioFilters: SYNC_AUDIO_FILTERS,
        startSec: trim.videoStartSec,
        durationSec: trim.videoDurationSec,
        maxDurationSec: trim.videoDurationSec ? null : ANALYSIS_MAX_DURATION_SEC,
      })
    } catch (err) {
      return syncErrorResponse(
        SyncErrorCodes.EXTRACT_FAILED,
        'Failed to extract guide audio from the selected video take.',
        { stage: 'extract-guide', detail: err.message },
      )
    }

    try {
      await normalizeAudioToWav(audioPath, studioWavPath, {
        startSec: trim.studioStartSec,
        durationSec: trim.studioDurationSec,
        maxDurationSec: trim.studioDurationSec ? null : ANALYSIS_MAX_DURATION_SEC,
        audioFilters: SYNC_AUDIO_FILTERS,
      })
    } catch (err) {
      return syncErrorResponse(
        SyncErrorCodes.NORMALIZATION_FAILED,
        'Failed to normalize the selected studio audio section.',
        { stage: 'normalize-studio', detail: err.message },
      )
    }

    let guidePcm
    let studioPcm
    try {
      guidePcm = await readNormalizedPcm(guideWavPath)
      studioPcm = await readNormalizedPcm(studioWavPath)
    } catch (err) {
      return syncErrorResponse(
        SyncErrorCodes.NORMALIZATION_FAILED,
        'Failed to read normalized audio for analysis.',
        { stage: 'read-pcm', detail: err.message },
      )
    }

    let alignment
    try {
      const trimmedAnalysis = trim.videoDurationSec && trim.studioDurationSec
      alignment = detectAlignmentOffset(guidePcm, studioPcm, {
        sampleRate: ANALYSIS_SAMPLE_RATE,
        maxOffsetMs: trimmedAnalysis ? 30000 : 60000,
      })
    } catch (err) {
      return syncErrorResponse(
        SyncErrorCodes.ALIGNMENT_FAILED,
        'Could not compute an alignment between guide and studio audio.',
        { stage: 'alignment', detail: err.message },
      )
    }

    const debug = {
      ...alignment.debug,
      trims: {
        videoStartMs: trim.videoStartMs,
        videoEndMs: trim.videoEndMs || videoDurationMs,
        studioStartMs: trim.studioStartMs,
        studioEndMs: trim.studioEndMs,
      },
    }

    if (alignment.fallbackToManual) {
      return {
        ...syncSuccessResponse({
          offsetMs: alignment.offsetMs,
          confidence: alignment.confidence,
          method: alignment.method,
          debug,
        }),
        success: false,
        error: SyncErrorCodes.LOW_CONFIDENCE,
        fallbackToManual: true,
        message: 'Auto-sync found a weak match. Use manual offset controls to fine-tune.',
      }
    }

    return syncSuccessResponse({
      offsetMs: alignment.offsetMs,
      confidence: alignment.confidence,
      method: alignment.method,
      debug,
    })
  } finally {
    await cleanupPaths(tempPaths)
  }
}