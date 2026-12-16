import type { Metadata } from "next"

import { ToolPage } from "@/components/site/tool-page"
import { getToolDefinition } from "@/components/site/tool-data"
import { SvgToPngTool } from "@/components/tools/svg-to-png-tool"
import { createPageMetadata } from "@/lib/site-metadata"

export const metadata: Metadata = createPageMetadata({
  title: "Convert SVGs – Free Online SVG Tool | iloveimage",
  description:
    "Need a raster image from vector artwork? Choose PNG or WebP and output size, then convert the SVG instantly in your browser without uploading.",
  path: "/svg-to-png",
})

const tool = getToolDefinition("/svg-to-png")

export default function SvgToPngPage() {
  return (
    <ToolPage
      title="Turn SVG Artwork into Crisp PNGs"
      description="Choose a PNG or WebP output, set its dimensions, and create a raster copy ready to use."
      path="/svg-to-png"
      accent={tool.accent}
    >
      <SvgToPngTool />
    </ToolPage>
  )
}
