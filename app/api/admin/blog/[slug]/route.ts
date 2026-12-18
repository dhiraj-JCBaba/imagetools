import { NextResponse } from "next/server"
import { deleteImageObjects } from "@/lib/blog-images"
import { deletePost, findPost } from "@/lib/blog-store"

export const runtime = "nodejs"

export async function DELETE(_request: Request, context: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await context.params
    const post = await findPost(slug)
    if (!post) return NextResponse.json({ error: "Post not found." }, { status: 404 })
    const paths = (post.images ?? []).flatMap((image) => [image.paths.original, image.paths.display, image.paths.thumbnail])
    await deleteImageObjects(paths)
    await deletePost(slug)
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error("Unable to delete blog post or images", error)
    return NextResponse.json({ error: "Unable to delete post and its stored images." }, { status: 500 })
  }
}
