/**
 * POST /api/auto-sync
 *
 * Accepts { sessionId } in the request body.
 * Reads file paths from the session's meta.json, runs the auto-sync pipeline,
 * and writes the resulting offset back to meta.json.
 */
import { runAutoSyncPipeline } from '../utils/autoSyncPipeline.js'
import { readMeta, patchMeta } from '../utils/sessionStore.js'
import { SyncErrorCodes, syncErrorResponse } from '../utils/syncErrors.js'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const sessionId = body?.sessionId

  if (!sessionId) {
    setResponseStatus(event, 400)
    return syncErrorResponse(SyncErrorCodes.MISSING_FILES, 'sessionId is required.')
  }

  const meta = await readMeta(sessionId)
  if (!meta) {
    setResponseStatus(event, 404)
    return syncErrorResponse(SyncErrorCodes.MISSING_FILES, 'Session not found or expired.')
  }

  const { videoPath, audioPath } = meta

  try {
    const result = await runAutoSyncPipeline({
      videoPath,
      audioPath,
      trims: {
        videoStartMs: body.videoStartMs,
        videoEndMs: body.videoEndMs,
        studioStartMs: body.studioStartMs,
        studioEndMs: body.studioEndMs,
      },
    })

    if (!result.success) {
      const status = result.error === SyncErrorCodes.LOW_CONFIDENCE ? 200 : 422
      setResponseStatus(event, status)
    } else {
      // Persist the discovered offset into the session
      await patchMeta(sessionId, {
        effectiveOffset: result.offsetMs,
        isAutoSynced: true,
        state: 'editor',
      }).catch(() => {})
    }

    return result
  } catch (err) {
    setResponseStatus(event, 500)
    return syncErrorResponse(
      SyncErrorCodes.ALIGNMENT_FAILED,
      'Auto-sync failed unexpectedly.',
      { detail: err.message },
    )
  }
})