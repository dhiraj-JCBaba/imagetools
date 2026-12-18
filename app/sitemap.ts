import type { MetadataRoute } from "next"

import { TOOL_DEFINITIONS } from "@/components/site/tool-data"
import { getPublishedPosts } from "@/lib/blog"
import { getCanonicalUrl } from "@/lib/site-metadata"

export const dynamic = "force-dynamic"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPublishedPosts()
  const routes = [
    "/",
    ...TOOL_DEFINITIONS.map((tool) => tool.href),
    "/about",
    "/contact",
    "/privacy-policy",
    "/terms-of-service",
    "/blog",
  ]

  return [
    ...routes.map((path) => ({
      url: getCanonicalUrl(path),
      changeFrequency: path === "/" ? ("weekly" as const) : ("monthly" as const),
      priority: path === "/" ? 1 : 0.8,
    })),
    ...posts.map((post) => ({
      url: getCanonicalUrl(`/blog/${encodeURIComponent(post.slug)}`),
      lastModified: new Date(post.updatedAt || post.publishedAt || Date.now()),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ]
}
