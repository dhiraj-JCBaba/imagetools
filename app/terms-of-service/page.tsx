import type { Metadata } from "next"
import Link from "next/link"

import { InformationPage } from "@/components/site/information-page"
import { createPageMetadata } from "@/lib/site-metadata"

export const metadata: Metadata = createPageMetadata({
  title: "Terms of Service – iloveimage",
  description:
    "Review the terms for using iloveimage image utilities, including permitted use, your responsibility for files and exports, and service availability.",
  path: "/terms-of-service",
})

export default function TermsOfServicePage() {
  return (
    <InformationPage
      title="Terms of Service"
      description="A few straightforward terms for using iloveimage and its browser-based image tools."
    >
      <p>Last updated: December 16, 2026</p>
      <section>
        <h2>Using the tools</h2>
        <p>
          You may use iloveimage for lawful personal or business image tasks.
          You are responsible for having the rights and permissions needed to
          use the files you select and the exports you create.
        </p>
      </section>
      <section>
        <h2>Your files and results</h2>
        <p>
          Core processing happens in your browser. Keep your own copy of
          important source files and review exports before relying on them.
          Results can vary with the source file, browser, and format; the tools
          are provided for general utility and are not a substitute for a
          professional editing workflow.
        </p>
      </section>
      <section>
        <h2>Availability</h2>
        <p>
          The site is provided as available. Features may change, and access
          may occasionally be interrupted for maintenance or technical
          reasons. To the extent allowed by applicable law, the project
          maintainers make no guarantees about uninterrupted access or that an
          export will meet a particular requirement.
        </p>
      </section>
      <section>
        <h2>Questions</h2>
        <p>
          If you have questions about these terms, email{" "}
          <a
            href="mailto:support@rihasoft.in"
            className="text-primary underline underline-offset-4"
          >
            support@rihasoft.in
          </a>
          . For information about browser storage and data handling, read our{" "}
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
