import multer from 'multer'
import ffmpeg from 'fluent-ffmpeg'
import { join } from 'path'
import { writeFile, unlink } from 'fs/promises'
import { existsSync, mkdirSync } from 'fs'
import { tmpdir } from 'os'

const upload = multer({ dest: tmpdir() })

export const config = {
  api: {
    bodyParser: false,
  },
}

export default defineEventHandler(async (event) => {
  // Only allow POST
  if (event.req.method !== 'POST') {
    event.res.statusCode = 405
    event.res.end('Method Not Allowed')
    return
  }

  // Parse multipart form
  await new Promise((resolve, reject) => {
    upload.fields([
      { name: 'video', maxCount: 1 },
      { name: 'audio', maxCount: 1 },
      { name: 'offset', maxCount: 1 },
      { name: 'trimStart', maxCount: 1 },
      { name: 'trimEnd', maxCount: 1 },
      { name: 'cropMode', maxCount: 1 },
      { name: 'stylePreset', maxCount: 1 },
    ])(event.req, event.res, (err) => {
      if (err) reject(err)
      else resolve()
    })
  })

  const files = event.req.files
  const fields = event.req.body
  if (!files || !files.video || !files.audio) {
    event.res.statusCode = 400
    event.res.end('Missing files')
    return
  }
  const videoPath = files.video[0].path
  const audioPath = files.audio[0].path
  const offset = parseInt(fields.offset || '0', 10)
  const trimStart = parseInt(fields.trimStart || '0', 10)
  const trimEnd = parseInt(fields.trimEnd || '0', 10)
  const cropMode = fields.cropMode || 'fit'
  const stylePreset = fields.stylePreset || 'original'

  // Use local tmp directory
  const localTmp = join(process.cwd(), 'tmp')
  if (!existsSync(localTmp)) mkdirSync(localTmp)

  // Output temp file
  const outputPath = join(localTmp, `exported-${Date.now()}.mp4`)
  const trimmedAudioPath = join(localTmp, `trimmed-audio-${Date.now()}.wav`)

  try {
    let audioForMux = audioPath
    // If trimming is needed, trim the audio first
    if (trimStart > 0 || trimEnd > 0) {
      // Get audio duration
      const audioDuration = await new Promise((resolve, reject) => {
        ffmpeg.ffprobe(audioPath, (err, metadata) => {
          if (err) reject(err)
          else resolve(metadata.format.duration)
        })
      })
      const durationSec = audioDuration - (trimStart + trimEnd) / 1000
      await new Promise((resolve, reject) => {
        ffmpeg(audioPath)
          .setStartTime(trimStart / 1000)
          .setDuration(durationSec)
          .output(trimmedAudioPath)
          .on('end', resolve)
          .on('error', reject)
          .run()
      })
      audioForMux = trimmedAudioPath
    }

    let ffmpegStderr = ''
    await new Promise((resolve, reject) => {
      let command = ffmpeg()
      
      // Video input (Input index 0)
      command = command.input(videoPath)
      
      // Audio input (Input index 1) with offset rules
      if (offset > 0) {
        command = command.input(audioForMux).inputOptions([`-itsoffset ${offset / 1000}`])
      } else if (offset < 0) {
        command = command.input(audioForMux).inputOptions([`-ss ${Math.abs(offset) / 1000}`])
      } else {
        command = command.input(audioForMux)
      }

      // Build video filters based on options
      let filters = []
      let needsReencode = false

      if (cropMode === 'fill') {
        // Crop 16:9 or custom horizontal to 9:16 vertical
        filters.push('crop=ih*9/16:ih')
        needsReencode = true
      }

      if (stylePreset === 'warm') {
        filters.push('eq=gamma_r=1.15:gamma_g=1.0:gamma_b=0.9:contrast=1.05')
        needsReencode = true
      } else if (stylePreset === 'cinematic') {
        filters.push('eq=gamma_r=0.9:gamma_g=0.95:gamma_b=1.15:contrast=1.15:saturation=1.1')
        needsReencode = true
      } else if (stylePreset === 'lofi') {
        filters.push('eq=saturation=0.6:contrast=0.95:brightness=-0.05')
        needsReencode = true
      }

      if (filters.length > 0) {
        command = command.videoFilters(filters.join(','))
      }

      if (needsReencode) {
        command = command.outputOptions([
          '-map 0:v:0',
          '-map 1:a:0',
          '-c:v libx264',
          '-preset superfast',
          '-c:a aac',
          '-shortest'
        ])
      } else {
        command = command.outputOptions([
          '-map 0:v:0',
          '-map 1:a:0',
          '-c:v copy',
          '-c:a aac',
          '-shortest'
        ])
      }

      command
        .on('stderr', (line) => { ffmpegStderr += line + '\n' })
        .on('end', resolve)
        .on('error', (err) => { reject(new Error(err.message + '\n' + ffmpegStderr)) })
        .save(outputPath)
    })

    // Stream file back
    const data = await import('fs').then(fs => fs.readFileSync(outputPath))
    event.res.setHeader('Content-Type', 'video/mp4')
    event.res.setHeader('Content-Disposition', 'attachment; filename="synced-video.mp4"')
    event.res.end(data)
  } catch (e) {
    event.res.statusCode = 500
    event.res.end('Export failed: ' + e.message)
  } finally {
    // Clean up temp files
    await Promise.all([
      unlink(videoPath).catch(() => {}),
      unlink(audioPath).catch(() => {}),
      unlink(outputPath).catch(() => {}),
      unlink(trimmedAudioPath).catch(() => {}),
    ])
  }
})
 
