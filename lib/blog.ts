import { findPost, listPosts, type BlogPost } from "@/lib/blog-store"

export async function getPublishedPosts(): Promise<BlogPost[]> {
  return listPosts(true)
}

export async function getPublishedPost(slug: string): Promise<BlogPost | null> {
  return findPost(slug, true)
}
