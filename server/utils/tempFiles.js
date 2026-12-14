import { writeFile, unlink } from 'fs/promises'
import { join } from 'path'
import { tmpdir } from 'os'
import { randomUUID } from 'crypto'

export async function writeTempFile(buffer, ext = 'bin') {
  const path = join(tmpdir(), `autoreel-${randomUUID()}.${ext}`)
  await writeFile(path, buffer)
  return path
}

export async function cleanupPaths(paths) {
  await Promise.all(
    paths.filter(Boolean).map((p) => unlink(p).catch(() => {})),
  )
}