import type { Metadata } from "next"

import { ToolPage } from "@/components/site/tool-page"
import { getToolDefinition } from "@/components/site/tool-data"
import { AspectRatioCropTool } from "@/components/tools/aspect-ratio-crop-tool"
import { createPageMetadata } from "@/lib/site-metadata"

export const metadata: Metadata = createPageMetadata({
  title: "Crop to Ratio – Free Online Image Crop Tool | iloveimage",
  description:
    "Preparing an image for a post or banner? Crop to a preset ratio or custom frame and download your image instantly in the browser, without uploading.",
  path: "/aspect-ratio-crop",
})

const tool = getToolDefinition("/aspect-ratio-crop")

export default function AspectRatioCropPage() {
  return (
    <ToolPage
      title="Crop Images to Any Aspect Ratio"
      description="Pick a ready-made frame for social posts and banners, or shape a custom crop around your subject."
      path="/aspect-ratio-crop"
      accent={tool.accent}
    >
      <AspectRatioCropTool />
    </ToolPage>
  )
}
