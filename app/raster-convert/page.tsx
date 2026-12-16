import type { Metadata } from "next"

import { ToolPage } from "@/components/site/tool-page"
import { getToolDefinition } from "@/components/site/tool-data"
import { RasterConvertTool } from "@/components/tools/raster-convert-tool"
import { createPageMetadata } from "@/lib/site-metadata"

export const metadata: Metadata = createPageMetadata({
  title: "Convert Images – Free Online Converter Tool | iloveimage",
  description:
    "Need a PNG, JPG, or WebP copy right away? Convert images in your browser, preview the result, and download instantly without a server upload.",
  path: "/raster-convert",
})

const tool = getToolDefinition("/raster-convert")

export default function RasterConvertPage() {
  return (
    <ToolPage
      title="Convert PNG, JPG & WebP Images"
      description="Choose a format, preview the converted image, and download your new copy immediately."
      path="/raster-convert"
      accent={tool.accent}
    >
      <RasterConvertTool />
    </ToolPage>
  )
}
