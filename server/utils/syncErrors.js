export const SyncErrorCodes = {
  NO_AUDIO_STREAM: 'NO_AUDIO_STREAM',
  EXTRACT_FAILED: 'EXTRACT_FAILED',
  NORMALIZATION_FAILED: 'NORMALIZATION_FAILED',
  ALIGNMENT_FAILED: 'ALIGNMENT_FAILED',
  LOW_CONFIDENCE: 'LOW_CONFIDENCE',
  MISSING_FILES: 'MISSING_FILES',
}

export function syncErrorResponse(code, message, debug = {}) {
  return {
    success: false,
    error: code,
    message,
    fallbackToManual: true,
    offsetMs: 0,
    confidence: 0,
    method: null,
    debug,
  }
}

export function syncSuccessResponse({ offsetMs, confidence, method, debug = {} }) {
  const fallbackToManual = confidence < 0.35
  return {
    success: !fallbackToManual,
    offsetMs,
    confidence,
    method,
    fallbackToManual,
    message: fallbackToManual
      ? 'Auto-sync found a weak match. Adjust manually using the waveform.'
      : 'Auto-sync completed successfully.',
    debug,
  }
}