import ffmpeg from 'fluent-ffmpeg'
import { readFile } from 'fs/promises'

export const ANALYSIS_SAMPLE_RATE = 16000
export const PREVIEW_SAMPLE_RATE = 22050
/** Unified rate + filters for sync workspace waveforms (guide + studio must match). */
export const SYNC_WAVEFORM_SAMPLE_RATE = 44100
export const SYNC_AUDIO_FILTERS = 'highpass=f=120,lowpass=f=12000'
export const ANALYSIS_MAX_DURATION_SEC = 90
export const PREVIEW_MAX_DURATION_SEC = 180
export const MAX_PCM_SAMPLES = ANALYSIS_SAMPLE_RATE * ANALYSIS_MAX_DURATION_SEC

export function probeMedia(filePath) {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(filePath, (err, data) => {
      if (err) reject(err)
      else resolve(data)
    })
  })
}

export function hasAudioStream(metadata) {
  return (metadata?.streams || []).some((s) => s.codec_type === 'audio')
}

function normalizeRotationDegrees(degrees) {
  const n = Math.round(Number(degrees))
  if (!Number.isFinite(n)) return 0
  return ((n % 360) + 360) % 360
}

/**
 * Read rotation metadata from a video stream (common on phone recordings).
 * Coded frames may be 1920×1080 while display orientation is portrait via rotate=90.
 */
export function getVideoRotationDegrees(stream) {
  if (!stream) return 0

  const tagRotate = stream.tags?.rotate
  if (tagRotate !== undefined && tagRotate !== '') {
    return normalizeRotationDegrees(tagRotate)
  }

  for (const entry of stream.side_data_list || []) {
    if (entry.rotation !== undefined && entry.rotation !== null && entry.rotation !== '') {
      return normalizeRotationDegrees(entry.rotation)
    }
  }

  return 0
}

export function getVideoDisplaySize(stream) {
  const codedWidth = stream?.width || 0
  const codedHeight = stream?.height || 0
  const rotation = getVideoRotationDegrees(stream)
  const swapped = rotation === 90 || rotation === 270

  const width = swapped ? codedHeight : codedWidth
  const height = swapped ? codedWidth : codedHeight

  let orientation = 'landscape'
  if (width === height) orientation = 'square'
  else if (height > width) orientation = 'portrait'

  return {
    width,
    height,
    rotation,
    orientation,
    codedWidth,
    codedHeight,
  }
}

function runFfmpegAudioExtract(inputPath, outputPath, options = {}) {
  const {
    sampleRate = ANALYSIS_SAMPLE_RATE,
    startSec = 0,
    durationSec = null,
    maxDurationSec = null,
    audioFilters = null,
  } = options

  return new Promise((resolve, reject) => {
    let command = ffmpeg(inputPath)
      .noVideo()
      .audioChannels(1)
      .audioFrequency(sampleRate)
      .audioCodec('pcm_s16le')
      .format('wav')

    if (audioFilters) {
      command = command.audioFilters(audioFilters)
    }

    if (startSec > 0) {
      command = command.setStartTime(startSec)
    }

    const effectiveDuration = durationSec ?? maxDurationSec
    if (effectiveDuration) {
      command = command.setDuration(effectiveDuration)
    }

    command
      .on('end', resolve)
      .on('error', reject)
      .save(outputPath)
  })
}

export function normalizeAudioToWav(inputPath, outputPath, options = {}) {
  const { sampleRate, ...rest } = options
  return runFfmpegAudioExtract(inputPath, outputPath, {
    sampleRate: sampleRate || ANALYSIS_SAMPLE_RATE,
    maxDurationSec: ANALYSIS_MAX_DURATION_SEC,
    ...rest,
  })
}

export function extractGuideAudioFromVideo(inputPath, outputPath, options = {}) {
  return runFfmpegAudioExtract(inputPath, outputPath, {
    sampleRate: PREVIEW_SAMPLE_RATE,
    maxDurationSec: PREVIEW_MAX_DURATION_SEC,
    ...options,
  })
}

/** Guide audio for sync UI + analysis — same chain as trimmed studio WAV. */
export function extractSyncGuideAudioFromVideo(inputPath, outputPath, options = {}) {
  return runFfmpegAudioExtract(inputPath, outputPath, {
    sampleRate: SYNC_WAVEFORM_SAMPLE_RATE,
    audioFilters: SYNC_AUDIO_FILTERS,
    ...options,
  })
}

export function trimVideoSegment(inputPath, outputPath, options = {}) {
  const { startSec = 0, durationSec } = options

  if (!durationSec || durationSec <= 0) {
    return Promise.reject(new Error('Trim duration must be greater than zero.'))
  }

  return new Promise((resolve, reject) => {
    let command = ffmpeg(inputPath)
      .setStartTime(startSec)
      .setDuration(durationSec)
      .outputOptions([
        '-c:v libx264',
        '-preset veryfast',
        '-crf 23',
        '-c:a aac',
        '-movflags +faststart',
      ])

    command
      .on('end', resolve)
      .on('error', reject)
      .save(outputPath)
  })
}

export async function readNormalizedPcm(wavPath, maxSamples = MAX_PCM_SAMPLES) {
  const buffer = await readFile(wavPath)
  return pcmFromWav(buffer, maxSamples)
}

export function pcmFromWav(buffer, maxSamples = MAX_PCM_SAMPLES) {
  if (buffer.length < 44) {
    throw new Error('WAV file too small')
  }

  const parsed = parseWavHeader(buffer)
  const { dataOffset, channels, sampleRate, bitsPerSample } = parsed

  if (!channels || channels > 8) {
    throw new Error(`Invalid WAV channel count: ${channels}`)
  }

  if (bitsPerSample !== 16) {
    throw new Error(`Unsupported WAV bit depth: ${bitsPerSample}`)
  }

  const bytesPerFrame = (bitsPerSample / 8) * channels
  const availableBytes = buffer.length - dataOffset
  if (availableBytes <= 0) {
    throw new Error('WAV data chunk is empty')
  }

  let sampleCount = Math.floor(availableBytes / bytesPerFrame)
  if (!Number.isFinite(sampleCount) || sampleCount <= 0) {
    throw new Error('Could not determine WAV sample count')
  }

  sampleCount = Math.min(sampleCount, maxSamples)

  const samples = new Float32Array(sampleCount)

  for (let i = 0; i < sampleCount; i++) {
    const frameOffset = dataOffset + i * bytesPerFrame
    let sum = 0
    for (let ch = 0; ch < channels; ch++) {
      sum += buffer.readInt16LE(frameOffset + ch * (bitsPerSample / 8))
    }
    samples[i] = (sum / channels) / 32768
  }

  return { samples, sampleRate }
}

function parseWavHeader(buffer) {
  let channels = 0
  let sampleRate = 0
  let bitsPerSample = 0
  let dataOffset = -1

  let offset = 12
  while (offset + 8 <= buffer.length) {
    const chunkId = buffer.toString('ascii', offset, offset + 4)
    const chunkSize = buffer.readUInt32LE(offset + 4)
    const chunkDataStart = offset + 8

    if (chunkId === 'fmt ') {
      channels = buffer.readUInt16LE(chunkDataStart + 2)
      sampleRate = buffer.readUInt32LE(chunkDataStart + 4)
      bitsPerSample = buffer.readUInt16LE(chunkDataStart + 14)
    } else if (chunkId === 'data') {
      dataOffset = chunkDataStart
      break
    }

    offset += 8 + chunkSize
    if (chunkSize % 2 === 1) offset += 1
  }

  if (dataOffset < 0) {
    throw new Error('WAV data chunk not found')
  }

  return { dataOffset, channels, sampleRate, bitsPerSample }
}