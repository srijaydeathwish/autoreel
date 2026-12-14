/**
 * POST /api/session/create
 *
 * Receives video + audio files (multipart), creates a server-side session,
 * extracts camera audio for waveform display, sets a session cookie.
 *
 * Returns: { sessionId, videoName, audioName, effectiveOffset, isAutoSynced }
 */
import { parseMultiUpload } from '../../utils/multerUpload.js'
import { createSessionDir, cleanupExpiredSessions, patchMeta } from '../../utils/sessionStore.js'
import ffmpeg from 'fluent-ffmpeg'

export default defineEventHandler(async (event) => {
  // Parse multipart upload (video + audio)
  let uploads
  try {
    uploads = await parseMultiUpload(event, [
      { name: 'video', maxCount: 1 },
      { name: 'audio', maxCount: 1 },
    ])
  } catch (err) {
    setResponseStatus(event, 400)
    return { error: 'Failed to parse upload: ' + err.message }
  }

  const { video, audio } = uploads.files
  if (!video || !audio) {
    setResponseStatus(event, 400)
    return { error: 'Both video and audio files are required.' }
  }

  // Generate session ID
  const sessionId = crypto.randomUUID()

  // Create session dir and move temp files into it
  let meta
  try {
    meta = await createSessionDir({
      sessionId,
      videoTmpPath: video.path,
      videoName: video.filename || 'video.mp4',
      audioTmpPath: audio.path,
      audioName: audio.filename || 'audio.mp3',
    })
  } catch (err) {
    setResponseStatus(event, 500)
    return { error: 'Failed to create session: ' + err.message }
  }

  // Extract camera audio from video (for waveform display)
  // Runs in background — we don't await it (client can poll or handle gracefully)
  extractCameraAudio(meta.videoPath, meta.cameraAudioPath).catch(() => {})

  // Create faststart web preview video in background for instant playback
  createPreviewVideo(meta.videoPath, meta.previewVideoPath).catch(() => {})

  // Prune expired sessions (non-blocking)
  cleanupExpiredSessions().catch(() => {})

  // Set session cookie (HttpOnly so JS can't read it, but we also return sessionId
  // in the body so the client can store it in a ref)
  setCookie(event, 'autoreel-sid', sessionId, {
    httpOnly: false, // needs to be readable by JS for restore flow
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24, // 24 hours
  })

  return {
    sessionId,
    videoName: meta.videoName,
    audioName: meta.audioName,
    effectiveOffset: 0,
    isAutoSynced: false,
  }
})

// Extract camera audio track from video → WAV (for waveform display)
function extractCameraAudio(videoPath, outputPath) {
  return new Promise((resolve, reject) => {
    ffmpeg(videoPath)
      .noVideo()
      .audioCodec('pcm_s16le')
      .audioFrequency(44100)
      .audioChannels(1)
      .output(outputPath)
      .on('end', resolve)
      .on('error', reject)
      .run()
  })
}

// Generate web-faststart preview video in background for stutter-free HTML5 video streaming
function createPreviewVideo(videoPath, outputPath) {
  return new Promise((resolve) => {
    ffmpeg(videoPath)
      .outputOptions(['-c copy', '-movflags +faststart'])
      .output(outputPath)
      .on('end', resolve)
      .on('error', () => {
        // Fallback to fast h264 transcode if stream copy fails (e.g. PCM audio or non-standard codecs)
        ffmpeg(videoPath)
          .outputOptions(['-c:v libx264', '-preset ultrafast', '-crf 23', '-c:a aac', '-movflags +faststart'])
          .output(outputPath)
          .on('end', resolve)
          .on('error', resolve)
          .run()
      })
      .run()
  })
}
