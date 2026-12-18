import { NextRequest, NextResponse } from "next/server"
import { randomUUID } from "node:crypto"

import { importImageUrl } from "@/lib/blog-images"

export const runtime = "nodejs"

export async function POST(request: NextRequest) {
  let payload: any
  try { payload = await request.json() } catch { return NextResponse.json({ error: "Paste valid JSON." }, { status: 400 }) }
  if (payload?.format !== "dhroopai-blog-copy") return NextResponse.json({ error: 'Unsupported format. Expected "dhroopai-blog-copy".' }, { status: 400 })
  if (payload?.version !== 1) return NextResponse.json({ error: `Unsupported DhroopAI copy version: ${String(payload?.version ?? "missing")}.` }, { status: 400 })
  const source = payload.post ?? payload.data ?? payload
  if (!source || typeof source !== "object" || Array.isArray(source) || typeof source.title !== "string" || typeof source.slug !== "string" || typeof source.body !== "string") return NextResponse.json({ error: "Copy must contain a post with title, slug, and body." }, { status: 400 })
  const postId = typeof request.headers.get("x-post-id") === "string" ? request.headers.get("x-post-id")! : randomUUID()
  const candidates = Array.isArray(source.images) ? source.images : source.image && typeof source.image === "object" ? [source.image] : typeof source.imageUrl === "string" ? [{ url: source.imageUrl, alt: source.imageAlt }] : []
  const images = []
  const warnings: string[] = []
  for (let index = 0; index < candidates.length; index += 1) {
    const image = candidates[index]
    const url = typeof image === "string" ? image : image?.url ?? image?.imageUrl ?? image?.publicUrl ?? image?.public_url ?? image?.src
    if (typeof url !== "string") { warnings.push(`Image ${index + 1}: no public URL was supplied.`); continue }
    try {
      images.push(await importImageUrl({ url, alt: image?.alt ?? image?.altText ?? image?.alt_text ?? source.imageAlt ?? "", prompt: image?.prompt ?? image?.imagePrompt ?? source.imagePrompt ?? "", filename: image?.filename ?? image?.originalFilename, placeAfter: image?.placeAfter ?? image?.place_after ?? null, postId }))
    } catch (error) {
      warnings.push(`Image ${index + 1} (${url}): ${error instanceof Error ? error.message : "Import failed."}`)
    }
  }
  return NextResponse.json({ postId, images, warnings })
}
