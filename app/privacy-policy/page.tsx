import type { Metadata } from "next"
import Link from "next/link"

import { InformationPage } from "@/components/site/information-page"
import { createPageMetadata } from "@/lib/site-metadata"

export const metadata: Metadata = createPageMetadata({
  title: "Privacy Policy – iloveimage",
  description:
    "Learn how iloveimage handles images, browser storage, cookies, and advertising. Core edits stay in your browser, and no ad network is currently installed.",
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
          The site does not currently use advertising or analytics cookies. The
          appearance setting may be saved in your browser&apos;s local storage
          so the light or dark theme can be remembered. Local storage is held
          by your browser and is not a cookie. Your browser and the hosting
          provider may process basic connection data when pages and assets are
          requested.
        </p>
      </section>
      <section>
        <h2>Advertising networks</h2>
        <p>
          iloveimage does not currently display third-party ads or load Google
          AdSense. If Google AdSense or another advertising network is enabled
          in the future, that provider may use cookies, web beacons, IP
          addresses, or similar technologies to deliver ads, limit repeated
          ads, measure performance, prevent fraud, or personalize advertising.
          The provider&apos;s data use would be subject to its own privacy
          terms and settings. Google explains its practices in its{" "}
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
