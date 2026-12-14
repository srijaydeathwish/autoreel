let ffmpeg

export async function extractAudioFromVideo(videoFile) {
  // Only run on client
  if (typeof window === 'undefined') return null

  if (!ffmpeg) {
    // Use dynamic import to avoid named import issues
    const FFmpeg = await import('@ffmpeg/ffmpeg')
    ffmpeg = FFmpeg.createFFmpeg({ log: false })
    ffmpeg.fetchFile = FFmpeg.fetchFile
  }
  if (!ffmpeg.isLoaded()) await ffmpeg.load()
  ffmpeg.FS('writeFile', 'input.mp4', await ffmpeg.fetchFile(videoFile))
  await ffmpeg.run('-i', 'input.mp4', '-vn', '-acodec', 'pcm_s16le', '-ar', '44100', '-ac', '2', 'output.wav')
  const data = ffmpeg.FS('readFile', 'output.wav')
  return new Blob([data.buffer], { type: 'audio/wav' })
} 
