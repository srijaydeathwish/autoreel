import multer from 'multer'
import { tmpdir } from 'os'

const MAX_FILE_BYTES = 500 * 1024 * 1024

const upload = multer({
  dest: tmpdir(),
  limits: { fileSize: MAX_FILE_BYTES },
})

function getReqRes(event) {
  return {
    req: event.node?.req || event.req,
    res: event.node?.res || event.res,
  }
}

function normalizeFile(file) {
  if (!file) return null
  return {
    path: file.path,
    filename: file.originalname || file.filename,
    mimeType: file.mimetype || 'application/octet-stream',
    size: file.size,
  }
}

function runMulter(middleware, event) {
  const { req, res } = getReqRes(event)
  return new Promise((resolve, reject) => {
    middleware(req, res, (err) => {
      if (err) reject(err)
      else resolve({ req, res })
    })
  })
}

export async function parseSingleUpload(event, fieldName) {
  const { req } = await runMulter(upload.single(fieldName), event)
  return normalizeFile(req.file)
}

export async function parseMultiUpload(event, fields) {
  const { req } = await runMulter(upload.fields(fields), event)
  const files = req.files || {}

  const result = {}
  for (const { name } of fields) {
    const entry = files[name]?.[0]
    result[name] = normalizeFile(entry)
  }
  return { files: result, fields: req.body || {} }
}