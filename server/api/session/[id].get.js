/**
 * GET /api/session/[id]
 * Returns session metadata, or 404 if not found / expired.
 */
import { readMeta } from '../../utils/sessionStore.js'

export default defineEventHandler(async (event) => {
  const sessionId = getRouterParam(event, 'id')

  const meta = await readMeta(sessionId)
  if (!meta) {
    setResponseStatus(event, 404)
    return { error: 'Session not found or expired.' }
  }

  // Check expiry
  if (Date.now() > meta.expiresAt) {
    setResponseStatus(event, 404)
    return { error: 'Session expired.' }
  }

  // Return safe subset (omit raw disk paths)
  return {
    sessionId: meta.sessionId,
    videoName: meta.videoName,
    audioName: meta.audioName,
    effectiveOffset: meta.effectiveOffset,
    isAutoSynced: meta.isAutoSynced,
    state: meta.state,
    createdAt: meta.createdAt,
    expiresAt: meta.expiresAt,
  }
})
