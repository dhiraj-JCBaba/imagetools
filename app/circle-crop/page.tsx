import type { Metadata } from "next"

import { ToolPage } from "@/components/site/tool-page"
import { getToolDefinition } from "@/components/site/tool-data"
import { CircleCropTool } from "@/components/tools/circle-crop-tool"
import { createPageMetadata } from "@/lib/site-metadata"

export const metadata: Metadata = createPageMetadata({
  title: "Circle Crop – Free Online Image Tool | iloveimage",
  description:
    "Need a profile picture for a circular frame? Position your image and export a circle crop with a transparent background instantly in your browser.",
  path: "/circle-crop",
})

const tool = getToolDefinition("/circle-crop")

export default function CircleCropPage() {
  return (
    <ToolPage
      title="Frame Your Image as a Perfect Circle"
      description="Adjust the framing, preview the round result, and save a transparent PNG in moments."
      path="/circle-crop"
      accent={tool.accent}
    >
      <CircleCropTool />
    </ToolPage>
  )
}
