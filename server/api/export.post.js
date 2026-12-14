import ffmpeg from 'fluent-ffmpeg'
import { join } from 'path'
import { unlink } from 'fs/promises'
import { existsSync, mkdirSync } from 'fs'
import { readMeta } from '../utils/sessionStore.js'
import { generateExportFilename } from '../utils/exportNaming.js'

export default defineEventHandler(async (event) => {
  if (event.node.req.method !== 'POST') {
    setResponseStatus(event, 405)
    return 'Method Not Allowed'
  }

  const body = await readBody(event)
  const { sessionId, offset, videoTrimStart, videoTrimEnd, cropMode, stylePreset } = body

  if (!sessionId) {
    setResponseStatus(event, 400)
    return 'sessionId is required.'
  }

  const meta = await readMeta(sessionId)
  if (!meta) {
    setResponseStatus(event, 404)
    return 'Session not found or expired.'
  }

  const { videoPath, audioPath } = meta
  const offsetMs       = parseInt(offset        ?? meta.effectiveOffset ?? 0, 10)
  const trimStartMs    = parseInt(videoTrimStart ?? 0, 10)
  const trimEndMs      = parseInt(videoTrimEnd   ?? 0, 10)
  const crop           = cropMode    ?? 'fit'
  const preset         = stylePreset ?? 'original'

  const localTmp = join(process.cwd(), 'tmp')
  if (!existsSync(localTmp)) mkdirSync(localTmp)
  const outputPath = join(localTmp, `exported-${Date.now()}.mp4`)

  try {
    let ffmpegStderr = ''
    await new Promise((resolve, reject) => {
      // ── Video input ───────────────────────────────────────────────────────────
      const trimStartSec = trimStartMs / 1000
      const offsetSec    = offsetMs    / 1000

      const videoInputOpts = []
      if (trimStartSec > 0) {
        videoInputOpts.push(`-ss ${trimStartSec.toFixed(6)}`)
      }
      if (trimEndMs > trimStartMs) {
        videoInputOpts.push(`-t ${((trimEndMs - trimStartMs) / 1000).toFixed(6)}`)
      }

      let command = ffmpeg().input(videoPath)
      if (videoInputOpts.length) command = command.inputOptions(videoInputOpts)

      // ── Audio input ───────────────────────────────────────────────────────────
      // At video time = trimStartSec, studio audio position = trimStartSec - offsetSec
      //  > 0 → seek audio forward  (-ss)
      //  < 0 → delay audio         (-itsoffset)
      const audioPositionSec = trimStartSec - offsetSec

      if (audioPositionSec > 0) {
        command = command.input(audioPath).inputOptions([`-ss ${audioPositionSec.toFixed(6)}`])
      } else if (audioPositionSec < 0) {
        command = command.input(audioPath).inputOptions([`-itsoffset ${(-audioPositionSec).toFixed(6)}`])
      } else {
        command = command.input(audioPath)
      }

      // ── Video filters ─────────────────────────────────────────────────────────
      const filters = []
      let needsReencode = false

      if (crop === 'fill') {
        filters.push('crop=ih*9/16:ih')
        needsReencode = true
      }
      if (preset === 'warm') {
        filters.push('eq=gamma_r=1.15:gamma_g=1.0:gamma_b=0.9:contrast=1.05')
        needsReencode = true
      } else if (preset === 'cinematic') {
        filters.push('eq=gamma_r=0.9:gamma_g=0.95:gamma_b=1.15:contrast=1.15:saturation=1.1')
        needsReencode = true
      } else if (preset === 'lofi') {
        filters.push('eq=saturation=0.6:contrast=0.95:brightness=-0.05')
        needsReencode = true
      }

      if (filters.length) command = command.videoFilters(filters.join(','))

      command.outputOptions(
        needsReencode
          ? ['-map 0:v:0', '-map 1:a:0', '-c:v libx264', '-preset superfast', '-c:a aac', '-shortest']
          : ['-map 0:v:0', '-map 1:a:0', '-c:v copy', '-c:a aac', '-shortest'],
      )

      command
        .on('stderr', (line) => { ffmpegStderr += line + '\n' })
        .on('end', resolve)
        .on('error', (err) => reject(new Error(err.message + '\n' + ffmpegStderr)))
        .save(outputPath)
    })

    // Stream the rendered MP4 back
    const fs = await import('fs')
    const data = fs.readFileSync(outputPath)
    const exportFilename = generateExportFilename('mp4')

    setResponseHeaders(event, {
      'Content-Type': 'video/mp4',
      'Content-Disposition': `attachment; filename="${exportFilename}"`,
      'Access-Control-Expose-Headers': 'Content-Disposition, X-Export-Filename',
      'X-Export-Filename': exportFilename,
    })
    return send(event, data, 'video/mp4')
  } catch (e) {
    setResponseStatus(event, 500)
    return 'Export failed: ' + e.message
  } finally {
    unlink(outputPath).catch(() => {})
    // Note: we do NOT delete session files — they stay for re-export
  }
})
