/** Waveform pixels per second — must match WaveSurfer minPxPerSec */
export const SYNC_WAVEFORM_PX_PER_SEC = 80

export function msToWaveformPx(ms) {
  return (ms / 1000) * SYNC_WAVEFORM_PX_PER_SEC
}

/**
 * Studio audio position (seconds) for a given video timeline position.
 * Positive offset delays studio relative to video.
 */
export function studioTimeForVideoSec(videoSec, offsetMs, studioTrimStartSec = 0) {
  const target = videoSec - offsetMs / 1000 + studioTrimStartSec
  return target
}

export function isStudioAudible(videoSec, offsetMs, studioTrimStartSec = 0, studioDurationSec = Infinity) {
  const t = studioTimeForVideoSec(videoSec, offsetMs, studioTrimStartSec)
  return t >= 0 && t < studioDurationSec
}