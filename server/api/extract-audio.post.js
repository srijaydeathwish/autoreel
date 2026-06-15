import multer from 'multer'
import ffmpeg from 'fluent-ffmpeg'
import { join } from 'path'
import { unlink } from 'fs/promises'
import { tmpdir } from 'os'

const upload = multer({ dest: tmpdir() })

export const config = {
  api: {
    bodyParser: false,
  },
}

export default defineEventHandler(async (event) => {
  if (event.req.method !== 'POST') {
    event.res.statusCode = 405
    event.res.end('Method Not Allowed')
    return
  }

  await new Promise((resolve, reject) => {
    upload.single('video')(event.req, event.res, (err) => {
      if (err) reject(err)
      else resolve()
    })
  })

  const file = event.req.file
  if (!file) {
    event.res.statusCode = 400
    event.res.end('Missing video file')
    return
  }
  const videoPath = file.path
  const audioPath = join(tmpdir(), `audio-${Date.now()}.wav`)

  try {
    await new Promise((resolve, reject) => {
      ffmpeg(videoPath)
        .noVideo()
        .audioCodec('pcm_s16le')
        .audioChannels(2)
        .audioFrequency(44100)
        .format('wav')
        .on('end', resolve)
        .on('error', reject)
        .save(audioPath)
    })
    const data = await import('fs').then(fs => fs.readFileSync(audioPath))
    event.res.setHeader('Content-Type', 'audio/wav')
    event.res.setHeader('Content-Disposition', 'attachment; filename="video-audio.wav"')
    event.res.end(data)
  } catch (e) {
    event.res.statusCode = 500
    event.res.end('Audio extraction failed: ' + e.message)
  } finally {
    await Promise.all([
      unlink(videoPath).catch(() => {}),
      unlink(audioPath).catch(() => {}),
    ])
  }
}) 
