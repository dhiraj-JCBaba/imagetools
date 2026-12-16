import type { Metadata } from "next"

import { ToolPage } from "@/components/site/tool-page"
import { getToolDefinition } from "@/components/site/tool-data"
import { ResizeImageTool } from "@/components/tools/resize-image-tool"
import { createPageMetadata } from "@/lib/site-metadata"

export const metadata: Metadata = createPageMetadata({
  title: "Resize Images – Free Online Image Tool | iloveimage",
  description:
    "Shrink large photos for sharing or enlarge artwork to fit a layout. Set exact dimensions and export instantly in your browser; your files stay local.",
  path: "/resize-image",
})

const tool = getToolDefinition("/resize-image")

export default function ResizeImagePage() {
  return (
    <ToolPage
      title="Set Image Dimensions in Seconds"
      description="Enter a width and height, preserve proportions when needed, and save the resized image directly from your browser."
      path="/resize-image"
      accent={tool.accent}
    >
      <ResizeImageTool />
    </ToolPage>
  )
}
