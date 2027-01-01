import "server-only"

import { lookup } from "node:dns/promises"
import { isIP } from "node:net"
import { randomUUID } from "node:crypto"
import sharp from "sharp"

export type StoredBlogImage = {
  id: string
  url: string
  thumbnailUrl: string
  originalUrl: string
  alt: string
  prompt: string
  originalFilename: string
  mimeType: string
  width: number
  height: number
  placeAfter: string | number | null
  paths: { original: string; display: string; thumbnail: string }
}

const MAX_BYTES = 12 * 1024 * 1024
const MAX_PIXELS = 40_000_000
const MAX_SIDE = 8_000
const MIME_EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }

function env(name: string) {
  const value = process.env[name]
  if (!value) throw new Error(`${name} is not configured`)
  return value
}

function storageKey() {
  const value = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!value) {
    throw new Error(
      "SUPABASE_SECRET_KEY (or legacy SUPABASE_SERVICE_ROLE_KEY) is not configured"
    )
  }
  return value
}

function storageHeaders(key: string, extra: Record<string, string> = {}) {
  const headers: Record<string, string> = { apikey: key, ...extra }
  if (!key.startsWith("sb_secret_")) {
    headers.Authorization = `Bearer ${key}`
  }
  return headers
}

function isPrivateV4(address: string) {
  const octets = address.split(".").map(Number)
  const [a, b] = octets
  return a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 100 && b! >= 64 && b! <= 127) || (a === 169 && b === 254) ||
    (a === 172 && b! >= 16 && b! <= 31) || (a === 192 && (b === 0 || b === 168)) ||
    (a === 198 && (b === 18 || b === 19))
}

async function assertPublicHttps(rawUrl: string) {
  const url = new URL(rawUrl)
  if (url.protocol !== "https:" || url.username || url.password) throw new Error("Image URLs must be public HTTPS URLs without embedded credentials.")
  if (url.hostname === "localhost" || url.hostname.endsWith(".localhost") || url.hostname.endsWith(".local")) throw new Error("Private or local image hosts are not allowed.")
  const ipVersion = isIP(url.hostname)
  if (ipVersion === 6) throw new Error("IPv6 image hosts are not accepted.")
  if (ipVersion === 4) {
    if (isPrivateV4(url.hostname)) throw new Error("Private image hosts are not allowed.")
    return url
  }
  const addresses = await lookup(url.hostname, { all: true, verbatim: true })
  if (!addresses.length || addresses.some((entry) => entry.family !== 4 || isPrivateV4(entry.address))) throw new Error("Image host does not resolve to a public address.")
  return url
}

async function readBounded(response: Response) {
  const length = Number(response.headers.get("content-length") ?? 0)
  if (length > MAX_BYTES) throw new Error("Image exceeds the 12 MB import limit.")
  if (!response.body) throw new Error("Image response was empty.")
  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > MAX_BYTES) {
      await reader.cancel()
      throw new Error("Image exceeds the 12 MB import limit.")
    }
    chunks.push(value)
  }
  return Buffer.concat(chunks.map((chunk) => Buffer.from(chunk)))
}

async function downloadImage(sourceUrl: string) {
  let current = sourceUrl
  for (let redirects = 0; redirects <= 3; redirects += 1) {
    const checked = await assertPublicHttps(current)
    const response = await fetch(checked, { redirect: "manual", signal: AbortSignal.timeout(12_000) })
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location")
      if (!location || redirects === 3) throw new Error("Image URL redirected too many times.")
      current = new URL(location, checked).toString()
      continue
    }
    if (!response.ok) throw new Error(`Image URL returned HTTP ${response.status}.`)
    const mime = (response.headers.get("content-type") ?? "").split(";")[0]!.trim().toLowerCase()
    if (!MIME_EXT[mime]) throw new Error("Only JPEG, PNG, and WebP images can be imported.")
    return { bytes: await readBounded(response), mime, filename: decodeURIComponent(checked.pathname.split("/").pop() || `image.${MIME_EXT[mime]}`) }
  }
  throw new Error("Image download failed.")
}

async function uploadObject(path: string, bytes: Buffer, mime: string) {
  const base = env("SUPABASE_URL").replace(/\/+$/, "")
  const bucket = env("SUPABASE_BLOG_IMAGES_BUCKET")
  const key = storageKey()
  await ensurePublicBucket(base, bucket, key)
  const response = await fetch(`${base}/storage/v1/object/${encodeURIComponent(bucket)}/${path.split("/").map(encodeURIComponent).join("/")}`, {
    method: "POST",
    headers: storageHeaders(key, { "Content-Type": mime, "x-upsert": "false" }),
    body: new Uint8Array(bytes),
    signal: AbortSignal.timeout(30_000),
  })
  if (!response.ok) {
    const details = (await response.text()).trim().slice(0, 400)
    throw new Error(
      `Supabase Storage upload failed (${response.status})${details ? `: ${details}` : "."}`
    )
  }
  return `${base}/storage/v1/object/public/${encodeURIComponent(bucket)}/${path.split("/").map(encodeURIComponent).join("/")}`
}

const bucketEnsures = new Map<string, Promise<void>>()
async function ensurePublicBucket(base: string, bucket: string, key: string) {
  const cacheKey = `${base}/${bucket}`
  let pending = bucketEnsures.get(cacheKey)
  if (!pending) {
    pending = (async () => {
      const headers = storageHeaders(key, { "Content-Type": "application/json" })
      const response = await fetch(`${base}/storage/v1/bucket/${encodeURIComponent(bucket)}`, { headers })
      if (response.status === 404) {
        const created = await fetch(`${base}/storage/v1/bucket`, { method: "POST", headers, body: JSON.stringify({ id: bucket, name: bucket, public: true, file_size_limit: MAX_BYTES, allowed_mime_types: Object.keys(MIME_EXT) }) })
        if (!created.ok && created.status !== 409) throw new Error(`Could not create public Supabase bucket (${created.status}).`)
        return
      }
      if (!response.ok) throw new Error(`Could not inspect Supabase bucket (${response.status}).`)
      const details = await response.json() as {
        public?: boolean
        file_size_limit?: number | string | null
        allowed_mime_types?: string[] | null
      }
      const allowedMimeTypes = Object.keys(MIME_EXT).sort()
      const currentMimeTypes = [...(details.allowed_mime_types ?? [])].sort()
      const bucketNeedsUpdate =
        details.public !== true ||
        Number(details.file_size_limit ?? 0) !== MAX_BYTES ||
        currentMimeTypes.join(",") !== allowedMimeTypes.join(",")

      if (bucketNeedsUpdate) {
        const updated = await fetch(`${base}/storage/v1/bucket/${encodeURIComponent(bucket)}`, {
          method: "PUT",
          headers,
          body: JSON.stringify({
            public: true,
            file_size_limit: MAX_BYTES,
            allowed_mime_types: allowedMimeTypes,
          }),
        })
        if (!updated.ok) {
          const details = (await updated.text()).trim().slice(0, 400)
          throw new Error(
            `Could not update Supabase bucket (${updated.status})${details ? `: ${details}` : "."}`
          )
        }
      }
    })().catch((error) => { bucketEnsures.delete(cacheKey); throw error })
    bucketEnsures.set(cacheKey, pending)
  }
  return pending
}

export async function storeBlogImage(input: {
  bytes: Buffer; mime: string; filename: string; alt: string; prompt?: string
  placeAfter?: string | number | null; postId: string
}) {
  const ext = MIME_EXT[input.mime]
  if (!ext || input.bytes.byteLength > MAX_BYTES) throw new Error("Unsupported image type or image exceeds the 12 MB limit.")
  const id = randomUUID()
  const prefix = `posts/${input.postId}/${id}`
  const image = sharp(input.bytes, { limitInputPixels: MAX_PIXELS, animated: false })
  const metadata = await image.metadata()
  if (!metadata.width || !metadata.height || metadata.width > MAX_SIDE || metadata.height > MAX_SIDE || metadata.width * metadata.height > MAX_PIXELS) throw new Error("Image dimensions exceed the 8,000 px side or 40 megapixel limit.")
  const display = await image.clone().rotate().webp({ quality: 82, effort: 4 }).toBuffer()
  const thumbnail = await image.clone().rotate().resize({ width: 480, height: 480, fit: "inside", withoutEnlargement: true }).webp({ quality: 76, effort: 4 }).toBuffer()
  const paths = { original: `${prefix}/original.${ext}`, display: `${prefix}/display.webp`, thumbnail: `${prefix}/thumbnail.webp` }
  const uploaded: string[] = []
  let originalUrl: string
  let url: string
  let thumbnailUrl: string
  try {
    originalUrl = await uploadObject(paths.original, input.bytes, input.mime); uploaded.push(paths.original)
    url = await uploadObject(paths.display, display, "image/webp"); uploaded.push(paths.display)
    thumbnailUrl = await uploadObject(paths.thumbnail, thumbnail, "image/webp"); uploaded.push(paths.thumbnail)
  } catch (error) {
    await deleteImageObjects(uploaded).catch(() => undefined)
    throw error
  }
  return {
    id, url, thumbnailUrl, originalUrl, alt: input.alt, prompt: input.prompt ?? "",
    originalFilename: input.filename.slice(0, 240), mimeType: input.mime,
    width: metadata.width, height: metadata.height, placeAfter: input.placeAfter ?? null, paths,
  } satisfies StoredBlogImage
}

export async function importImageUrl(source: {
  url: string; alt?: string; prompt?: string; filename?: string
  placeAfter?: string | number | null; postId: string
}) {
  const downloaded = await downloadImage(source.url)
  return storeBlogImage({ ...downloaded, filename: source.filename || downloaded.filename, alt: source.alt ?? "", prompt: source.prompt, placeAfter: source.placeAfter, postId: source.postId })
}

export async function deleteImageObjects(paths: string[]) {
  if (!paths.length) return
  const base = env("SUPABASE_URL").replace(/\/+$/, "")
  const bucket = env("SUPABASE_BLOG_IMAGES_BUCKET")
  const key = storageKey()
  const response = await fetch(`${base}/storage/v1/object/${encodeURIComponent(bucket)}`, {
    method: "DELETE",
    headers: storageHeaders(key, { "Content-Type": "application/json" }),
    body: JSON.stringify({ prefixes: paths }),
  })
  if (!response.ok) throw new Error(`Supabase Storage delete failed (${response.status}).`)
}
