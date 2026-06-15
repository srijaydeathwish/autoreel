import multer from 'multer'
import ffmpeg from 'fluent-ffmpeg'
import { join } from 'path'
import { unlink } from 'fs/promises'
import { tmpdir } from 'os'
import { readFileSync } from 'fs'

const upload = multer({ dest: tmpdir() })

export const config = {
  api: {
    bodyParser: false,
  },
}

function pcmFromWav(buffer) {
  // Skip WAV header (44 bytes), return Int16Array
  return new Int16Array(buffer.buffer, buffer.byteOffset + 44, (buffer.length - 44) / 2)
}

function crossCorrelate(a, b, maxLag = 44100 * 5) { // max 5s lag
  let bestLag = 0
  let bestCorr = -Infinity
  for (let lag = -maxLag; lag <= maxLag; lag += 441) { // step 10ms
    let sum = 0
    let count = 0
    for (let i = 0; i < a.length; i++) {
      const j = i + lag
      if (j >= 0 && j < b.length) {
        sum += a[i] * b[j]
        count++
      }
    }
    const corr = sum / (count || 1)
    if (corr > bestCorr) {
      bestCorr = corr
      bestLag = lag
    }
  }
  return bestLag * 1000 / 44100 // samples to ms
}

export default defineEventHandler(async (event) => {
  if (event.req.method !== 'POST') {
    event.res.statusCode = 405
    event.res.end('Method Not Allowed')
    return
  }

  await new Promise((resolve, reject) => {
    upload.fields([
      { name: 'video', maxCount: 1 },
      { name: 'audio', maxCount: 1 },
    ])(event.req, event.res, (err) => {
      if (err) reject(err)
      else resolve()
    })
  })

  const files = event.req.files
  if (!files || !files.video || !files.audio) {
    event.res.statusCode = 400
    event.res.end('Missing files')
    return
  }
  const videoPath = files.video[0].path
  const audioPath = files.audio[0].path
  const videoAudioPath = join(tmpdir(), `video-audio-${Date.now()}.wav`)
  const studioAudioPath = join(tmpdir(), `studio-audio-${Date.now()}.wav`)

  try {
    // Extract audio from video
    await new Promise((resolve, reject) => {
      ffmpeg(videoPath)
        .noVideo()
        .audioCodec('pcm_s16le')
        .audioChannels(1)
        .audioFrequency(44100)
        .format('wav')
        .on('end', resolve)
        .on('error', reject)
        .save(videoAudioPath)
    })
    // Convert uploaded audio to mono wav
    await new Promise((resolve, reject) => {
      ffmpeg(audioPath)
        .noVideo()
        .audioCodec('pcm_s16le')
        .audioChannels(1)
        .audioFrequency(44100)
        .format('wav')
        .on('end', resolve)
        .on('error', reject)
        .save(studioAudioPath)
    })
    // Read PCM data
    const videoPcm = pcmFromWav(readFileSync(videoAudioPath))
    const studioPcm = pcmFromWav(readFileSync(studioAudioPath))
    // Use a 30s window for speed
    const minLen = Math.min(videoPcm.length, studioPcm.length, 44100 * 30)
    const offsetMs = crossCorrelate(videoPcm.subarray(0, minLen), studioPcm.subarray(0, minLen))
    event.res.setHeader('Content-Type', 'application/json')
    event.res.end(JSON.stringify({ offset: Math.round(offsetMs) }))
  } catch (e) {
    event.res.statusCode = 500
    event.res.end('Auto sync failed: ' + e.message)
  } finally {
    await Promise.all([
      unlink(videoPath).catch(() => {}),
      unlink(audioPath).catch(() => {}),
      unlink(videoAudioPath).catch(() => {}),
      unlink(studioAudioPath).catch(() => {}),
    ])
  }
}) 
