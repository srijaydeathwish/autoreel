/**
 * server/utils/sessionStore.js
 *
 * Shared utilities for server-side session management.
 * Each session lives in:  uploads/<sessionId>/
 *   video.<ext>           – original video
 *   audio.<ext>           – original studio audio
 *   camera-audio.wav      – extracted camera audio (for waveform)
 *   meta.json             – session metadata
 */

import { join, extname } from 'path'
import { readFile, writeFile, rm, mkdir, readdir, rename } from 'fs/promises'
import { existsSync, mkdirSync } from 'fs'

export const UPLOADS_DIR = join(process.cwd(), 'uploads')
export const SESSION_TTL_MS = 24 * 60 * 60 * 1000 // 24 hours

// ── Directory helpers ─────────────────────────────────────────────────────────

export function ensureUploadsDir() {
  if (!existsSync(UPLOADS_DIR)) mkdirSync(UPLOADS_DIR, { recursive: true })
}

export function getSessionDir(sessionId) {
  return join(UPLOADS_DIR, sessionId)
}

export function getMetaPath(sessionId) {
  return join(getSessionDir(sessionId), 'meta.json')
}

// ── Meta read/write ───────────────────────────────────────────────────────────

export async function readMeta(sessionId) {
  try {
    const raw = await readFile(getMetaPath(sessionId), 'utf-8')
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export async function writeMeta(sessionId, data) {
  await writeFile(getMetaPath(sessionId), JSON.stringify(data, null, 2), 'utf-8')
}

export async function patchMeta(sessionId, patch) {
  const meta = await readMeta(sessionId)
  if (!meta) throw new Error(`Session ${sessionId} not found`)
  const updated = { ...meta, ...patch }
  await writeMeta(sessionId, updated)
  return updated
}

// ── Session lifecycle ─────────────────────────────────────────────────────────

/**
 * Create a new session directory and move uploaded temp files into it.
 * @param {object} opts
 * @param {string} opts.sessionId
 * @param {string} opts.videoTmpPath  – path from multer temp storage
 * @param {string} opts.videoName     – original filename (e.g. IMG_4555.mov)
 * @param {string} opts.audioTmpPath
 * @param {string} opts.audioName
 */
export async function createSessionDir({ sessionId, videoTmpPath, videoName, audioTmpPath, audioName }) {
  ensureUploadsDir()
  const dir = getSessionDir(sessionId)
  await mkdir(dir, { recursive: true })

  const videoExt = extname(videoName) || '.mp4'
  const audioExt = extname(audioName) || '.mp3'
  const videoPath = join(dir, `video${videoExt}`)
  const audioPath = join(dir, `audio${audioExt}`)

  // Move from OS temp → permanent session dir
  await rename(videoTmpPath, videoPath).catch(async () => {
    // rename fails across filesystems — fall back to copy+delete
    const { copyFile } = await import('fs/promises')
    const { unlink } = await import('fs/promises')
    await copyFile(videoTmpPath, videoPath)
    await unlink(videoTmpPath).catch(() => {})
  })

  await rename(audioTmpPath, audioPath).catch(async () => {
    const { copyFile } = await import('fs/promises')
    const { unlink } = await import('fs/promises')
    await copyFile(audioTmpPath, audioPath)
    await unlink(audioTmpPath).catch(() => {})
  })

  const now = Date.now()
  const meta = {
    sessionId,
    videoName,
    audioName,
    videoPath,
    audioPath,
    previewVideoPath: join(dir, 'preview.mp4'),
    cameraAudioPath: join(dir, 'camera-audio.wav'),
    effectiveOffset: 0,
    isAutoSynced: false,
    state: 'uploaded',
    createdAt: now,
    expiresAt: now + SESSION_TTL_MS,
  }

  await writeMeta(sessionId, meta)
  return meta
}

export async function deleteSessionDir(sessionId) {
  const dir = getSessionDir(sessionId)
  await rm(dir, { recursive: true, force: true })
}

// ── Cleanup expired sessions ──────────────────────────────────────────────────
// Called on every session create to prune stale uploads.

export async function cleanupExpiredSessions() {
  ensureUploadsDir()
  try {
    const entries = await readdir(UPLOADS_DIR)
    await Promise.all(entries.map(async (entry) => {
      const meta = await readMeta(entry)
      if (!meta || Date.now() > meta.expiresAt) {
        await deleteSessionDir(entry).catch(() => {})
      }
    }))
  } catch {}
}
