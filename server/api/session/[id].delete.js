/**
 * DELETE /api/session/[id]
 * Deletes session files and metadata from disk.
 */
import { deleteSessionDir, readMeta } from '../../utils/sessionStore.js'

export default defineEventHandler(async (event) => {
  const sessionId = getRouterParam(event, 'id')

  const meta = await readMeta(sessionId)
  if (!meta) {
    // Already gone — that's fine
    setResponseStatus(event, 204)
    return null
  }

  await deleteSessionDir(sessionId)

  setResponseStatus(event, 204)
  return null
})
