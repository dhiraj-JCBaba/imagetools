import { NextRequest, NextResponse } from "next/server"

import { listPosts, savePost, type BlogPost } from "@/lib/blog-store"

export const runtime = "nodejs"

export async function GET() {
  try {
    return NextResponse.json(await listPosts())
  } catch (error) {
    console.error("Unable to read local blog posts", error)
    return NextResponse.json({ error: "Blog storage is unavailable." }, { status: 503 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const value = (await request.json()) as BlogPost
    if (!value.title?.trim() || !value.slug?.trim() || !value.body?.trim()) {
      return NextResponse.json({ error: "Title, slug, and body are required." }, { status: 400 })
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.slug)) {
      return NextResponse.json({ error: "Slug must use lowercase letters, numbers, and hyphens." }, { status: 400 })
    }
    if (value.status !== "draft" && value.status !== "published") {
      return NextResponse.json({ error: "Choose draft or published status." }, { status: 400 })
    }
    return NextResponse.json(await savePost(value))
  } catch (error) {
    console.error("Unable to save local blog post", error)
    return NextResponse.json({ error: "Unable to save the post. Check MongoDB configuration." }, { status: 503 })
  }
}
