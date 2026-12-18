import { NextRequest, NextResponse } from "next/server"
import { deleteImageObjects, storeBlogImage } from "@/lib/blog-images"
import { getPostImage, removePostImage } from "@/lib/blog-store"

export const runtime = "nodejs"

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData()
    const file = form.get("file")
    const postId = String(form.get("postId") ?? "")
    if (!(file instanceof File) || !postId) return NextResponse.json({ error: "Choose an image and post." }, { status: 400 })
    if (file.size > 12 * 1024 * 1024) return NextResponse.json({ error: "Image exceeds the 12 MB limit." }, { status: 413 })
    const result = await storeBlogImage({ bytes: Buffer.from(await file.arrayBuffer()), mime: file.type, filename: file.name, alt: String(form.get("alt") ?? ""), postId })
    return NextResponse.json(result)
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Image upload failed." }, { status: 400 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const slug = request.nextUrl.searchParams.get("slug") ?? ""
    const id = request.nextUrl.searchParams.get("id") ?? ""
    const image = await getPostImage(slug, id)
    if (!image) return NextResponse.json({ error: "Image not found on this saved post." }, { status: 404 })
    await deleteImageObjects([image.paths.original, image.paths.display, image.paths.thumbnail])
    await removePostImage(slug, id)
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error("Unable to delete blog image", error)
    return NextResponse.json({ error: "Unable to delete image objects." }, { status: 500 })
  }
}
