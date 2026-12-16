import type { MetadataRoute } from "next"

import { TOOL_DEFINITIONS } from "@/components/site/tool-data"
import { getCanonicalUrl } from "@/lib/site-metadata"

export const dynamic = "force-dynamic"

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()
  const routes = [
    "/",
    ...TOOL_DEFINITIONS.map((tool) => tool.href),
    "/about",
    "/contact",
    "/privacy-policy",
    "/terms-of-service",
  ]

  return routes.map((path) => ({
    url: getCanonicalUrl(path),
    lastModified,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.8,
  }))
}
