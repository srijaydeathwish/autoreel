import multer from 'multer'
import { unlink } from 'fs/promises'
import { tmpdir } from 'os'
import { getVideoDisplaySize, probeMedia } from '../utils/media.js'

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
    upload.single('file')(event.req, event.res, (err) => {
      if (err) reject(err)
      else resolve()
    })
  })

  const file = event.req.file
  if (!file) {
    event.res.statusCode = 400
    event.res.end('Missing file')
    return
  }

  const filePath = file.path

  try {
    const metadata = await probeMedia(filePath)

    const streams = metadata.streams || []
    const hasAudio = streams.some((s) => s.codec_type === 'audio')
    const hasVideo = streams.some((s) => s.codec_type === 'video')

    const videoStream = streams.find((s) => s.codec_type === 'video')
    const audioStream = streams.find((s) => s.codec_type === 'audio')
    const display = videoStream ? getVideoDisplaySize(videoStream) : null

    const responseData = {
      format: metadata.format.format_name,
      duration: parseFloat(metadata.format.duration || 0),
      size: parseInt(metadata.format.size || 0, 10),
      bitRate: parseInt(metadata.format.bit_rate || 0, 10),
      hasAudio,
      hasVideo,
      video: videoStream ? {
        codec: videoStream.codec_name,
        width: display.width,
        height: display.height,
        orientation: display.orientation,
        rotation: display.rotation,
        codedWidth: display.codedWidth,
        codedHeight: display.codedHeight,
        frameRate: videoStream.r_frame_rate,
      } : null,
      audio: audioStream ? {
        codec: audioStream.codec_name,
        sampleRate: parseInt(audioStream.sample_rate || 0, 10),
        channels: audioStream.channels,
      } : null,
    }

    event.res.setHeader('Content-Type', 'application/json')
    event.res.end(JSON.stringify(responseData))
  } catch (e) {
    event.res.statusCode = 500
    event.res.end(JSON.stringify({ error: e.message }))
  } finally {
    await unlink(filePath).catch(() => {})
  }
})