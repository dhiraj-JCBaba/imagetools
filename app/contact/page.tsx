import type { Metadata } from "next"
import Link from "next/link"

import { InformationPage } from "@/components/site/information-page"
import { createPageMetadata } from "@/lib/site-metadata"

export const metadata: Metadata = createPageMetadata({
  title: "Contact iloveimage – Site Support",
  description:
    "Have a question about resizing, cropping, or converting images? Contact the iloveimage maintainers about a tool, site issue, privacy concern, or suggestion.",
  path: "/contact",
})

export default function ContactPage() {
  return (
    <InformationPage
      title="Contact iloveimage"
      description="Send a question, report a problem, or share an idea with the people maintaining the site."
    >
      <section>
        <h2>Get in touch</h2>
        <p>
          Email the iloveimage maintainers at{" "}
          <a
            href="mailto:support@rihasoft.in"
            className="text-primary underline underline-offset-4"
          >
            support@rihasoft.in
          </a>
          . Please include the tool name and browser you were using if you are
          reporting a problem. You do not need to attach an image.
        </p>
      </section>
      <section>
        <h2>Privacy questions</h2>
        <p>
          For details about local image processing, browser storage, and
          advertising disclosures, read the{" "}
          <Link
            href="/privacy-policy"
            className="text-primary underline underline-offset-4"
          >
            privacy policy
          </Link>
          .
        </p>
      </section>
    </InformationPage>
  )
}
