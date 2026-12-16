import type { Metadata } from "next"

import { ToolPage } from "@/components/site/tool-page"
import { getToolDefinition } from "@/components/site/tool-data"
import { TrimTransparentPixelsTool } from "@/components/tools/trim-transparent-pixels-tool"
import { createPageMetadata } from "@/lib/site-metadata"

export const metadata: Metadata = createPageMetadata({
  title: "Trim Transparent Edges – Free Online PNG Tool | iloveimage",
  description:
    "Remove transparent margins from logos and icons in seconds. Detect visible bounds and download a tightly cropped PNG or WebP directly in your browser.",
  path: "/trim-transparent-pixels",
})

const tool = getToolDefinition("/trim-transparent-pixels")

export default function TrimTransparentPixelsPage() {
  return (
    <ToolPage
      title="Cut Away Empty Transparent Borders"
      description="Find the visible artwork automatically, review the close crop, and export a trimmed transparent image."
      path="/trim-transparent-pixels"
      accent={tool.accent}
    >
      <TrimTransparentPixelsTool />
    </ToolPage>
  )
}
