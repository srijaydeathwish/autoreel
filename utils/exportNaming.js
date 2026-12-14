/**
 * AutoReel Export Naming Config
 * Change EXPORT_PREFIX to update the output filename prefix across the application.
 */
export const EXPORT_PREFIX = 'autoreel-'

/**
 * Generates a unique filename for exported media files.
 * Example format: autoreel-20260808-221530-a7b2.mp4
 *
 * @param {string} ext - File extension (default: 'mp4')
 * @returns {string} Unique formatted filename with prefix
 */
export function generateExportFilename(ext = 'mp4') {
  const now = new Date()
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '')
  const timeStr = now.toTimeString().slice(0, 8).replace(/:/g, '')
  const randomHash = Math.random().toString(36).substring(2, 6)

  return `${EXPORT_PREFIX}${dateStr}-${timeStr}-${randomHash}.${ext}`
}
