import type { Metadata } from "next"
import Link from "next/link"

import { InformationPage } from "@/components/site/information-page"
import { createPageMetadata } from "@/lib/site-metadata"

export const metadata: Metadata = createPageMetadata({
  title: "Privacy Policy – iloveimage",
  description:
    "Learn how iloveimage processes images locally and handles browser storage, cookies, and third-party advertising from abscloud.org and bauval.org.",
  path: "/privacy-policy",
})

export default function PrivacyPolicyPage() {
  return (
    <InformationPage
      title="Privacy Policy"
      description="How iloveimage handles image files, browser storage, cookies, and advertising technologies."
    >
      <p>
        Applies to{" "}
        <a
          href="https://iloveimage.app"
          className="text-primary underline underline-offset-4"
        >
          https://iloveimage.app
        </a>
        . Last updated: December 16, 2026.
      </p>
      <section>
        <h2>Images and browser processing</h2>
        <p>
          The core image tools process selected files in your browser using
          browser APIs such as Canvas and Web Workers. The files you select are
          not uploaded to an iloveimage server for image processing. Your
          browser may keep temporary preview data in memory or object URLs
          while a tool is open; those previews are used to show and export your
          edits.
        </p>
      </section>
      <section>
        <h2>Cookies and browser storage</h2>
        <p>
          iloveimage does not set a first-party cookie for image editing. The
          appearance setting may be saved in your browser&apos;s local storage
          so the light or dark theme can be remembered. The advertising scripts
          on this site are provided by abscloud.org and bauval.org; those
          providers and their partners may set or read cookies, use local
          storage or similar technologies, and process connection information
          such as your IP address when their ads load. Your browser and the
          hosting provider may also process basic connection data when pages
          and assets are requested.
        </p>
      </section>
      <section>
        <h2>Advertising networks</h2>
        <p>
          Advertising content is loaded from abscloud.org and bauval.org. The
          networks serving that content may use cookies, web beacons, IP
          addresses, or similar technologies to deliver ads, limit repeated
          ads, measure performance, prevent fraud, or personalize advertising.
          iloveimage does not currently load Google AdSense. If AdSense or
          another network is added, its data use will be subject to its own
          privacy terms and settings. Google explains its practices in its{" "}
          <a
            href="https://support.google.com/adsense/answer/7549925"
            target="_blank"
            rel="noreferrer"
            className="text-primary underline underline-offset-4"
          >
            AdSense cookie information
          </a>
          .
        </p>
      </section>
      <section>
        <h2>Your choices and questions</h2>
        <p>
          You can clear or block browser storage and cookies through your
          browser settings. Blocking storage may prevent the site from
          remembering your theme. For privacy questions, contact{" "}
          <a
            href="mailto:support@rihasoft.in"
            className="text-primary underline underline-offset-4"
          >
            support@rihasoft.in
          </a>
          . See also our{" "}
          <Link
            href="/terms-of-service"
            className="text-primary underline underline-offset-4"
          >
            terms of service
          </Link>
          .
        </p>
      </section>
    </InformationPage>
  )
}
