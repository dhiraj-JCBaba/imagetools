import { DHROOPAI_API_ORIGIN, DHROOPAI_SITE_KEY } from "@/lib/blog-config"

export type BlogPost = {
  slug: string
  title: string
  excerpt: string
  content: string
  publishedAt: string | null
  imageUrl: string | null
  imageAlt: string
}

function getApiOrigin() {
  if (!DHROOPAI_API_ORIGIN) throw new Error("BACKEND_ORIGIN is not configured")
  return DHROOPAI_API_ORIGIN.replace(/\/+$/, "")
}

function getSiteKey() {
  if (!DHROOPAI_SITE_KEY) throw new Error("NEXT_PUBLIC_BLOG_SITE_SLUG is not configured")
  return DHROOPAI_SITE_KEY
}

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null
}

function stringField(value: unknown, ...keys: string[]): string {
  const data = record(value)
  for (const key of keys) {
    if (typeof data?.[key] === "string") return data[key] as string
  }
  return ""
}

function normalizePost(value: unknown): BlogPost | null {
  const post = record(value)
  if (!post) return null
  const image = record(post.image) ?? record(post.featuredImage) ?? record(post.featured_image)
  const slug = stringField(post, "slug")
  const title = stringField(post, "title")
  const content = stringField(post, "content", "body")
  if (!slug || !title || !content) return null

  return {
    slug,
    title,
    excerpt: stringField(post, "excerpt", "summary", "description"),
    content,
    publishedAt: stringField(post, "publishedAt", "published_at", "publishedDate") || null,
    imageUrl:
      stringField(post, "imageUrl", "image_url", "featuredImageUrl", "featured_image_url") ||
      stringField(image, "url", "src") ||
      null,
    imageAlt:
      stringField(post, "imageAlt", "image_alt", "featuredImageAlt", "featured_image_alt") ||
      stringField(image, "alt", "altText", "alt_text"),
  }
}

function isPublished(value: unknown) {
  const post = record(value)
  if (!post) return false
  const status = post.status
  if (typeof status === "string" && status.toLowerCase() !== "published") return false
  if (post.published === false || post.isPublished === false || post.is_published === false)
    return false
  return true
}

async function request(path: string) {
  const url = new URL(`${getApiOrigin()}${path}`)
  url.searchParams.set("site", getSiteKey())
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    next: { revalidate: 300 },
  })
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`DhroopAI blog request failed (${response.status})`)
  return response.json() as Promise<unknown>
}

export async function getPublishedPosts(): Promise<BlogPost[] | null> {
  let payload: unknown
  try {
    payload = await request("/api/blog/posts")
  } catch (error) {
    console.error("Unable to load DhroopAI blog posts:", error)
    return null
  }
  if (payload === null) return []
  const root = record(payload)
  const values = Array.isArray(payload)
    ? payload
    : Array.isArray(root?.posts)
      ? root.posts
      : Array.isArray(root?.data)
        ? root.data
        : Array.isArray(record(root?.data)?.posts)
          ? (record(root?.data)?.posts as unknown[])
          : []
  return values
    .filter(isPublished)
    .map(normalizePost)
    .filter((post): post is BlogPost => post !== null)
}

export async function getPublishedPost(slug: string): Promise<BlogPost | null> {
  let payload: unknown
  try {
    payload = await request(`/api/blog/posts/${encodeURIComponent(slug)}`)
  } catch (error) {
    console.error("Unable to load DhroopAI blog post:", error)
    return null
  }
  if (payload === null) return null
  const root = record(payload)
  const value = root?.post ?? record(root?.data)?.post ?? root?.data ?? payload
  if (!isPublished(value)) return null
  const post = normalizePost(value)
  if (!post || post.slug !== slug) return null
  return post
}
