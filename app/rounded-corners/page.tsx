import type { Metadata } from "next"

import { getToolDefinition } from "@/components/site/tool-data"
import { RoundedCornersTool } from "@/components/tools/rounded-corners-tool"
import { ToolPage } from "@/components/site/tool-page"
import { createPageMetadata } from "@/lib/site-metadata"

export const metadata: Metadata = createPageMetadata({
  title: "Round Image Corners – Free Online Image Tool | iloveimage",
  description:
    "Give square image corners a softer look without opening a full editor. Set a corner radius and export a transparent PNG instantly in your browser.",
  path: "/rounded-corners",
})

const tool = getToolDefinition("/rounded-corners")

export default function RoundedCornersPage() {
  return (
    <ToolPage
      title="Soften Image Corners in One Step"
      description="Adjust the corner radius to suit your design, then save a transparent image with the original proportions preserved."
      path="/rounded-corners"
      accent={tool.accent}
    >
      <RoundedCornersTool />
    </ToolPage>
  )
}
