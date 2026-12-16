import type { Metadata } from "next"
import Link from "next/link"

import { InformationPage } from "@/components/site/information-page"
import { createPageMetadata } from "@/lib/site-metadata"

export const metadata: Metadata = createPageMetadata({
  title: "About iloveimage – Browser Image Tools",
  description:
    "iloveimage offers focused image tools for quick edits in your browser. Learn what the tools do, how local processing works, and who maintains the project.",
  path: "/about",
})

export default function AboutPage() {
  return (
    <InformationPage
      title="About iloveimage"
      description="A small set of practical image tools for everyday edits, built to work directly in your browser."
    >
      <section>
        <h2>Why these tools exist</h2>
        <p>
          iloveimage makes common image tasks quick and approachable. Use the
          tools to resize pictures, convert formats, crop to a shape or ratio,
          soften corners, trim transparent margins, or turn SVG artwork into a
          raster image.
        </p>
      </section>
      <section>
        <h2>Designed for quick local edits</h2>
        <p>
          Core image processing runs in your browser. Choose a tool, adjust the
          result, and save the exported file without sending the image to an
          iloveimage processing server.
        </p>
      </section>
      <section>
        <h2>Maintained by</h2>
        <p>
          iloveimage is maintained by RihaSoft. For questions or feedback, use
          the{" "}
          <Link
            href="/contact"
            className="text-primary underline underline-offset-4"
          >
            contact page
          </Link>
          .
        </p>
      </section>
    </InformationPage>
  )
}
