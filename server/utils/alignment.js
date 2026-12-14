import { ANALYSIS_SAMPLE_RATE } from './media.js'

const DEFAULT_MAX_OFFSET_MS = 60000
const COARSE_STEP_MS = 5
const LOW_CONFIDENCE_THRESHOLD = 0.22

// ===== Chroma-based alignment (primary method) =====

const FFT_SIZE = 2048
const HOP_SIZE = 512
const NUM_CHROMA = 12

function hanningWindow(n) {
  const w = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    w[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (n - 1)))
  }
  return w
}

/**
 * In-place radix-2 FFT. Returns magnitude spectrum (first half + DC).
 */
function fftMagnitude(samples, fftSize) {
  const real = new Float64Array(fftSize)
  const imag = new Float64Array(fftSize)
  for (let i = 0; i < fftSize && i < samples.length; i++) {
    real[i] = samples[i]
  }

  // Bit-reversal permutation
  for (let i = 1, j = 0; i < fftSize; i++) {
    let bit = fftSize >> 1
    while (j & bit) {
      j ^= bit
      bit >>= 1
    }
    j ^= bit
    if (i < j) {
      ;[real[i], real[j]] = [real[j], real[i]]
      ;[imag[i], imag[j]] = [imag[j], imag[i]]
    }
  }

  // Butterfly passes
  for (let size = 2; size <= fftSize; size *= 2) {
    const half = size >> 1
    const angle = (-2 * Math.PI) / size
    const wR = Math.cos(angle)
    const wI = Math.sin(angle)

    for (let i = 0; i < fftSize; i += size) {
      let cR = 1
      let cI = 0
      for (let j = 0; j < half; j++) {
        const idx = i + j + half
        const tR = cR * real[idx] - cI * imag[idx]
        const tI = cR * imag[idx] + cI * real[idx]
        real[idx] = real[i + j] - tR
        imag[idx] = imag[i + j] - tI
        real[i + j] += tR
        imag[i + j] += tI
        const newR = cR * wR - cI * wI
        cI = cR * wI + cI * wR
        cR = newR
      }
    }
  }

  const halfN = fftSize >> 1
  const mag = new Float32Array(halfN + 1)
  for (let i = 0; i <= halfN; i++) {
    mag[i] = Math.sqrt(real[i] * real[i] + imag[i] * imag[i])
  }
  return mag
}

/**
 * Compute a 12-bin chromagram from raw PCM samples.
 * Returns flat Float32Array of numFrames × 12, plus metadata.
 */
function computeChromagram(samples, sampleRate) {
  const win = hanningWindow(FFT_SIZE)
  const numFrames = Math.max(0, Math.floor((samples.length - FFT_SIZE) / HOP_SIZE) + 1)
  if (numFrames <= 0) return null

  const chromagram = new Float32Array(numFrames * NUM_CHROMA)
  const halfN = FFT_SIZE >> 1

  // Precompute FFT-bin → chroma-bin mapping (60 Hz to 5 kHz)
  const binChroma = new Int8Array(halfN + 1)
  binChroma.fill(-1)
  for (let k = 1; k <= halfN; k++) {
    const freq = (k * sampleRate) / FFT_SIZE
    if (freq < 60 || freq > 5000) continue
    const midi = 69 + 12 * Math.log2(freq / 440)
    binChroma[k] = ((Math.round(midi) % 12) + 12) % 12
  }

  const windowed = new Float32Array(FFT_SIZE)

  for (let frame = 0; frame < numFrames; frame++) {
    const offset = frame * HOP_SIZE
    for (let i = 0; i < FFT_SIZE; i++) {
      windowed[i] = (samples[offset + i] || 0) * win[i]
    }

    const mag = fftMagnitude(windowed, FFT_SIZE)
    const fo = frame * NUM_CHROMA
    for (let k = 1; k <= halfN; k++) {
      const c = binChroma[k]
      if (c >= 0) chromagram[fo + c] += mag[k]
    }

    // L2-normalize each chroma frame
    let norm = 0
    for (let c = 0; c < NUM_CHROMA; c++) norm += chromagram[fo + c] * chromagram[fo + c]
    norm = Math.sqrt(norm) || 1
    for (let c = 0; c < NUM_CHROMA; c++) chromagram[fo + c] /= norm
  }

  return { chromagram, numFrames, frameRate: sampleRate / HOP_SIZE }
}

function chromaFrameSimilarity(cA, frameA, cB, frameB) {
  let dot = 0
  let nA = 0
  let nB = 0
  const oA = frameA * NUM_CHROMA
  const oB = frameB * NUM_CHROMA
  for (let c = 0; c < NUM_CHROMA; c++) {
    const a = cA[oA + c]
    const b = cB[oB + c]
    dot += a * b
    nA += a * a
    nB += b * b
  }
  const denom = Math.sqrt(nA * nB)
  return denom > 0 ? dot / denom : 0
}

/**
 * Cross-correlate two chromagrams across a range of frame lags.
 *
 * Positive lagFrames: guide[t] is compared with studio[t + lag].
 * If studio content appears at later frame indices (studio lags guide),
 * the best match will be at a positive lag.
 */
function chromaCrossCorrelation(guideC, studioC, guideFrames, studioFrames, maxLagFrames, stepFrames = 1) {
  let bestLag = 0
  let bestScore = -Infinity
  const minOverlapFrames = Math.max(10, Math.min(guideFrames, studioFrames) * 0.15)

  for (let lag = -maxLagFrames; lag <= maxLagFrames; lag += stepFrames) {
    let sum = 0
    let count = 0
    for (let t = 0; t < guideFrames; t++) {
      const st = t + lag
      if (st < 0 || st >= studioFrames) continue
      sum += chromaFrameSimilarity(guideC, t, studioC, st)
      count++
    }
    if (count < minOverlapFrames) continue
    const score = sum / count
    if (score > bestScore) {
      bestScore = score
      bestLag = lag
    }
  }
  return { bestLag, bestScore }
}

/**
 * Refine a chroma lag by searching sample-by-sample around the coarse result.
 */
function refineChromaLag(guideC, studioC, guideFrames, studioFrames, coarseLagFrames, radiusFrames) {
  let bestLag = coarseLagFrames
  let bestScore = -Infinity
  const minOverlap = Math.max(10, Math.min(guideFrames, studioFrames) * 0.15)

  for (let lag = coarseLagFrames - radiusFrames; lag <= coarseLagFrames + radiusFrames; lag++) {
    let sum = 0
    let count = 0
    for (let t = 0; t < guideFrames; t++) {
      const st = t + lag
      if (st < 0 || st >= studioFrames) continue
      sum += chromaFrameSimilarity(guideC, t, studioC, st)
      count++
    }
    if (count < minOverlap) continue
    const score = sum / count
    if (score > bestScore) {
      bestScore = score
      bestLag = lag
    }
  }
  return { bestLag, bestScore }
}

// ===== Transient-based alignment (fallback method) =====

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

function resampleLinear(samples, fromRate, toRate) {
  if (fromRate === toRate) return samples
  const ratio = fromRate / toRate
  const outLength = Math.floor(samples.length / ratio)
  const out = new Float32Array(outLength)
  for (let i = 0; i < outLength; i++) {
    const pos = i * ratio
    const idx = Math.floor(pos)
    const frac = pos - idx
    const a = samples[idx] ?? 0
    const b = samples[idx + 1] ?? a
    out[i] = a + (b - a) * frac
  }
  return out
}

function normalizeSignal(samples) {
  let sum = 0
  for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i]
  const rms = Math.sqrt(sum / samples.length) || 1
  const out = new Float32Array(samples.length)
  for (let i = 0; i < samples.length; i++) out[i] = samples[i] / rms
  return out
}

function highpass(samples, sampleRate, cutoffHz = 120) {
  const rc = 1 / (2 * Math.PI * cutoffHz)
  const dt = 1 / sampleRate
  const alpha = rc / (rc + dt)
  const out = new Float32Array(samples.length)
  let prevIn = samples[0] || 0
  let prevOut = 0
  for (let i = 0; i < samples.length; i++) {
    const x = samples[i]
    prevOut = alpha * (prevOut + x - prevIn)
    prevIn = x
    out[i] = prevOut
  }
  return out
}

function preprocessForAlignment(samples, sampleRate, { emphasizeGuide = false } = {}) {
  let out = highpass(samples, sampleRate, emphasizeGuide ? 180 : 120)
  out = emphasizeTransients(out, Math.floor(sampleRate * 0.006))
  return normalizeSignal(out)
}

function preparePair(guidePcm, studioPcm, targetRate) {
  const guideRate = guidePcm.sampleRate || targetRate
  const studioRate = studioPcm.sampleRate || targetRate

  let guide = guidePcm.samples
  let studio = studioPcm.samples

  if (guideRate !== targetRate) guide = resampleLinear(guide, guideRate, targetRate)
  if (studioRate !== targetRate) studio = resampleLinear(studio, studioRate, targetRate)

  const windowSamples = Math.min(guide.length, studio.length)
  if (windowSamples < targetRate) {
    throw new Error('Audio too short for alignment')
  }

  return {
    guide: preprocessForAlignment(guide.subarray(0, windowSamples), targetRate, { emphasizeGuide: true }),
    studio: preprocessForAlignment(studio.subarray(0, windowSamples), targetRate),
    guideRaw: guide.subarray(0, windowSamples),
    studioRaw: studio.subarray(0, windowSamples),
    windowSamples,
    sampleRate: targetRate,
  }
}

function sliceForLag(a, b, lagSamples) {
  if (lagSamples >= 0) {
    const len = Math.min(a.length - lagSamples, b.length)
    if (len <= 0) return null
    return { a: a.subarray(0, len), b: b.subarray(lagSamples, lagSamples + len) }
  }

  const shift = -lagSamples
  const len = Math.min(a.length, b.length - shift)
  if (len <= 0) return null
  return { a: a.subarray(shift, shift + len), b: b.subarray(0, len) }
}

function normalizedCorrelation(a, b) {
  const len = Math.min(a.length, b.length)
  if (len < 256) return -Infinity

  let dot = 0
  let normA = 0
  let normB = 0

  for (let i = 0; i < len; i++) {
    const av = a[i]
    const bv = b[i]
    dot += av * bv
    normA += av * av
    normB += bv * bv
  }

  const denom = Math.sqrt(normA * normB)
  if (!denom) return -Infinity
  return dot / denom
}

function scoreLag(a, b, lagSamples) {
  const slices = sliceForLag(a, b, lagSamples)
  if (!slices) return -Infinity
  return normalizedCorrelation(slices.a, slices.b)
}

function buildEnergyEnvelope(samples, windowSize) {
  const length = Math.floor(samples.length / windowSize)
  const envelope = new Float32Array(length)

  for (let i = 0; i < length; i++) {
    let sum = 0
    const start = i * windowSize
    for (let j = 0; j < windowSize; j++) {
      const v = samples[start + j]
      sum += v * v
    }
    envelope[i] = Math.sqrt(sum / windowSize)
  }

  return envelope
}

function buildOnsetEnvelope(envelope) {
  const onset = new Float32Array(envelope.length)
  for (let i = 1; i < envelope.length; i++) {
    onset[i] = Math.max(0, envelope[i] - envelope[i - 1])
  }
  return onset
}

function emphasizeTransients(samples, windowSize) {
  const out = new Float32Array(samples.length)
  for (let i = 0; i < samples.length; i++) {
    let sum = 0
    const start = Math.max(0, i - windowSize + 1)
    const count = i - start + 1
    for (let j = start; j <= i; j++) sum += samples[j]
    out[i] = samples[i] - sum / count
  }
  return out
}

function coarseLagSearch(a, b, maxLagSamples, stepSamples) {
  let bestLag = 0
  let bestScore = -Infinity
  const scores = []

  for (let lag = -maxLagSamples; lag <= maxLagSamples; lag += stepSamples) {
    const score = scoreLag(a, b, lag)
    scores.push({ lag, score })
    if (score > bestScore) {
      bestScore = score
      bestLag = lag
    }
  }

  return { bestLag, bestScore, scores }
}

function refineLagSearch(a, b, coarseLag, refineRadiusSamples) {
  let bestLag = coarseLag
  let bestScore = -Infinity

  for (let lag = coarseLag - refineRadiusSamples; lag <= coarseLag + refineRadiusSamples; lag++) {
    const score = scoreLag(a, b, lag)
    if (score > bestScore) {
      bestScore = score
      bestLag = lag
    }
  }

  return { bestLag, bestScore }
}

function computeConfidence(bestScore, peakRatio) {
  const normalizedBest = clamp(Math.abs(bestScore), 0, 1)
  return clamp(normalizedBest * 0.55 + peakRatio * 0.45, 0, 1)
}

// ===== Lag → Offset conversion =====

/**
 * Convert lag (in samples) to offset (in ms).
 *
 * Sign convention:
 *   sliceForLag: positive lag means guide[t] matches studio[t+lag]
 *     → studio content appears at LATER positions → studio lags guide
 *
 *   studioTimeForVideoSec: studioTime = videoSec - offsetMs/1000
 *     → positive offset means studio plays from an EARLIER position
 *
 *   To align when studio content is at t+lag, we need:
 *     studioTime = videoSec + lagSec
 *     videoSec + lagSec = videoSec - offsetMs/1000
 *     offsetMs = -lagSec * 1000
 *
 *   So: offsetMs = -(lagSamples / sampleRate) * 1000
 */
function lagSamplesToOffsetMs(lagSamples, sampleRate) {
  return -Math.round((lagSamples / sampleRate) * 1000)
}

// ===== Main alignment function =====

/**
 * Detect how many milliseconds to shift studio audio so it aligns with guide audio.
 *
 * Strategy:
 * 1. Primary: Chroma-based cross-correlation (pitch content matching — robust to
 *    recording quality differences between camera and DAW audio)
 * 2. Fallback: Onset/transient cross-correlation (time-domain — works when
 *    recordings sound similar)
 */
export function detectAlignmentOffset(guidePcm, studioPcm, options = {}) {
  const sampleRate = options.sampleRate || ANALYSIS_SAMPLE_RATE
  const maxOffsetMs = options.maxOffsetMs || DEFAULT_MAX_OFFSET_MS

  const { guide, studio, guideRaw, studioRaw, windowSamples } = preparePair(guidePcm, studioPcm, sampleRate)
  const maxLagSamples = Math.floor((maxOffsetMs / 1000) * sampleRate)

  console.log(`[AutoSync] input: ${windowSamples} samples (${(windowSamples / sampleRate).toFixed(1)}s), sr=${sampleRate}, maxOffset=±${maxOffsetMs}ms`)

  // ===== Method 1: Chroma-based alignment =====
  let chromaResult = null
  try {
    const guideChroma = computeChromagram(guideRaw, sampleRate)
    const studioChroma = computeChromagram(studioRaw, sampleRate)

    if (guideChroma && studioChroma) {
      const frameRate = guideChroma.frameRate
      const maxLagFrames = Math.floor((maxOffsetMs / 1000) * frameRate)

      // Coarse search: step by ~100ms (≈3 frames at 31 fps)
      const coarseStep = Math.max(1, Math.round(0.1 * frameRate))
      const coarse = chromaCrossCorrelation(
        guideChroma.chromagram, studioChroma.chromagram,
        guideChroma.numFrames, studioChroma.numFrames,
        maxLagFrames, coarseStep,
      )

      console.log(`[AutoSync] chroma coarse: lag=${coarse.bestLag} frames (${(coarse.bestLag / frameRate * 1000).toFixed(0)}ms), score=${coarse.bestScore.toFixed(4)}`)

      // Refine: ±200ms around coarse result
      const refineRadius = Math.max(1, Math.round(0.2 * frameRate))
      const refined = refineChromaLag(
        guideChroma.chromagram, studioChroma.chromagram,
        guideChroma.numFrames, studioChroma.numFrames,
        coarse.bestLag, refineRadius,
      )

      const lagMs = Math.round((refined.bestLag / frameRate) * 1000)
      // Convert frame lag to sample lag for offset calculation
      const lagSamples = Math.round((lagMs / 1000) * sampleRate)
      const offsetMs = lagSamplesToOffsetMs(lagSamples, sampleRate)

      // Chroma correlation typically ranges 0.4–0.9 for matching audio
      const chromaConfidence = clamp(refined.bestScore, 0, 1)

      chromaResult = {
        offsetMs,
        confidence: chromaConfidence,
        lagMs,
        bestScore: refined.bestScore,
        coarseScore: coarse.bestScore,
      }

      console.log(`[AutoSync] chroma refined: lag=${refined.bestLag} frames (${lagMs}ms), score=${refined.bestScore.toFixed(4)}, offset=${offsetMs}ms`)
    }
  } catch (err) {
    console.warn('[AutoSync] chroma alignment failed, falling back to transient:', err.message)
  }

  // ===== Method 2: Transient/onset fallback =====
  const envelopeWindow = Math.max(1, Math.floor(sampleRate * 0.02))
  const guideOnset = buildOnsetEnvelope(buildEnergyEnvelope(guide, envelopeWindow))
  const studioOnset = buildOnsetEnvelope(buildEnergyEnvelope(studio, envelopeWindow))

  const envelopeStep = Math.max(1, Math.floor((COARSE_STEP_MS / 1000) * sampleRate / envelopeWindow))
  const envelopeMaxLag = Math.floor(maxLagSamples / envelopeWindow)

  const coarseOnset = coarseLagSearch(guideOnset, studioOnset, envelopeMaxLag, envelopeStep)
  const coarseLagSamples = coarseOnset.bestLag * envelopeWindow

  const guideTransient = emphasizeTransients(guide, Math.floor(sampleRate * 0.008))
  const studioTransient = emphasizeTransients(studio, Math.floor(sampleRate * 0.008))

  const coarseStepSamples = Math.max(1, Math.floor((COARSE_STEP_MS / 1000) * sampleRate))
  const coarseTransient = coarseLagSearch(guideTransient, studioTransient, maxLagSamples, coarseStepSamples)

  const seedLag = coarseTransient.bestLag
  const refineRadius = Math.min(maxLagSamples, Math.floor(sampleRate * 1.5))
  let transientRefined = refineLagSearch(guideTransient, studioTransient, seedLag, refineRadius)

  if (transientRefined.bestScore < coarseTransient.bestScore - 0.02) {
    transientRefined = { bestLag: coarseTransient.bestLag, bestScore: coarseTransient.bestScore }
  }

  const transientOffsetMs = lagSamplesToOffsetMs(transientRefined.bestLag, sampleRate)
  const transientConfidence = clamp(Math.abs(transientRefined.bestScore), 0, 1)

  console.log(`[AutoSync] transient: lag=${transientRefined.bestLag} samples (${-transientOffsetMs}ms), score=${transientRefined.bestScore.toFixed(4)}`)

  // ===== Choose best method =====
  let offsetMs, confidence, method

  if (chromaResult && chromaResult.bestScore >= 0.35) {
    // Chroma method has a clear match — use it
    offsetMs = chromaResult.offsetMs
    confidence = chromaResult.confidence
    method = 'chroma-cross-correlation'
    console.log(`[AutoSync] using CHROMA result (score ${chromaResult.bestScore.toFixed(4)} ≥ 0.35)`)
  } else if (chromaResult && chromaResult.bestScore >= 0.25 && transientConfidence < 0.35) {
    // Chroma has moderate match, transient is weak — prefer chroma
    offsetMs = chromaResult.offsetMs
    confidence = chromaResult.confidence * 0.8
    method = 'chroma-cross-correlation-moderate'
    console.log(`[AutoSync] using CHROMA result (moderate ${chromaResult.bestScore.toFixed(4)}, transient weak ${transientConfidence.toFixed(4)})`)
  } else if (transientConfidence >= 0.35) {
    // Transient has strong match
    offsetMs = transientOffsetMs
    confidence = transientConfidence
    method = 'onset-transient-correlation'
    console.log(`[AutoSync] using TRANSIENT result (score ${transientConfidence.toFixed(4)} ≥ 0.35)`)
  } else if (chromaResult) {
    // Both weak — use whichever is higher
    if (chromaResult.bestScore > transientConfidence) {
      offsetMs = chromaResult.offsetMs
      confidence = chromaResult.confidence * 0.6
      method = 'chroma-low-confidence'
    } else {
      offsetMs = transientOffsetMs
      confidence = transientConfidence * 0.6
      method = 'transient-low-confidence'
    }
    console.log(`[AutoSync] both methods weak, using ${method}`)
  } else {
    offsetMs = transientOffsetMs
    confidence = transientConfidence * 0.6
    method = 'transient-only-low-confidence'
    console.log(`[AutoSync] chroma unavailable, using transient (weak)`)
  }

  const fallbackToManual = confidence < LOW_CONFIDENCE_THRESHOLD

  const result = {
    offsetMs,
    confidence,
    fallbackToManual,
    method,
    debug: {
      sampleRate,
      analysisWindowSec: windowSamples / sampleRate,
      offsetMs,
      method,
      chroma: chromaResult
        ? {
            offsetMs: chromaResult.offsetMs,
            lagMs: chromaResult.lagMs,
            bestScore: Number(chromaResult.bestScore.toFixed(4)),
            coarseScore: Number(chromaResult.coarseScore.toFixed(4)),
          }
        : null,
      transient: {
        offsetMs: transientOffsetMs,
        lagMs: -transientOffsetMs,
        bestScore: Number(transientRefined.bestScore.toFixed(4)),
        onsetLagMs: Math.round((coarseLagSamples / sampleRate) * 1000),
      },
      lowConfidenceThreshold: LOW_CONFIDENCE_THRESHOLD,
    },
  }

  console.log(
    `[AutoSync] FINAL: offset=${result.offsetMs}ms confidence=${(result.confidence * 100).toFixed(1)}% method=${result.method} fallback=${result.fallbackToManual}`,
  )

  return result
}