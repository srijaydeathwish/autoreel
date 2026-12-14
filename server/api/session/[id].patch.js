/**
 * PATCH /api/session/[id]
 * Updates mutable session fields: effectiveOffset, isAutoSynced, state.
 */
import { patchMeta, readMeta } from '../../utils/sessionStore.js'

export default defineEventHandler(async (event) => {
  const sessionId = getRouterParam(event, 'id')

  const meta = await readMeta(sessionId)
  if (!meta) {
    setResponseStatus(event, 404)
    return { error: 'Session not found.' }
  }

  const body = await readBody(event)

  // Only allow patching safe fields
  const allowed = ['effectiveOffset', 'isAutoSynced', 'state']
  const patch = {}
  for (const key of allowed) {
    if (key in body) patch[key] = body[key]
  }

  const updated = await patchMeta(sessionId, patch)

  return {
    sessionId: updated.sessionId,
    effectiveOffset: updated.effectiveOffset,
    isAutoSynced: updated.isAutoSynced,
    state: updated.state,
  }
})
