/**
 * Build onset (transient) peaks for WaveSurfer display.
 * Camera + DAW raw waveforms look unrelated; onset peaks align visually for manual sync.
 */
export async function computeOnsetPeaks(audioUrl, numPeaks = 12000) {
  const response = await fetch(audioUrl)
  const arrayBuffer = await response.arrayBuffer()
  const ctx = new AudioContext()
  try {
    const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0))
    const sampleRate = decoded.sampleRate
    const duration = decoded.duration
    const ch0 = decoded.getChannelData(0)
    const ch1 = decoded.numberOfChannels > 1 ? decoded.getChannelData(1) : null

    const mono = new Float32Array(ch0.length)
    for (let i = 0; i < ch0.length; i++) {
      mono[i] = ch1 ? (ch0[i] + ch1[i]) / 2 : ch0[i]
    }

    const window = Math.max(1, Math.floor(sampleRate * 0.012))
    const envelope = new Float32Array(mono.length)
    for (let i = 0; i < mono.length; i++) {
      let sum = 0
      const end = Math.min(mono.length, i + window)
      for (let j = i; j < end; j++) sum += mono[j] * mono[j]
      envelope[i] = Math.sqrt(sum / (end - i))
    }

    const onset = new Float32Array(mono.length)
    for (let i = 1; i < mono.length; i++) {
      onset[i] = Math.max(0, envelope[i] - envelope[i - 1])
    }

    const peaks = new Float32Array(numPeaks)
    const step = onset.length / numPeaks
    for (let i = 0; i < numPeaks; i++) {
      const start = Math.floor(i * step)
      const end = Math.floor((i + 1) * step)
      let max = 0
      for (let j = start; j < end; j++) max = Math.max(max, onset[j])
      peaks[i] = max
    }

    let peakMax = 0
    for (let i = 0; i < peaks.length; i++) peakMax = Math.max(peakMax, peaks[i])
    if (peakMax > 0) {
      for (let i = 0; i < peaks.length; i++) peaks[i] /= peakMax
    }

    return { peaks: [peaks], duration, sampleRate }
  } finally {
    await ctx.close()
  }
}

export async function loadWaveSurferWithOnsetPeaks(ws, audioUrl) {
  const { peaks, duration } = await computeOnsetPeaks(audioUrl)
  await ws.load(audioUrl, peaks, duration)
}