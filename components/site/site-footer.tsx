import Link from "next/link"

import { TOOL_DEFINITIONS } from "@/components/site/tool-data"

const LEGAL_LINKS = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy-policy", label: "Privacy" },
  { href: "/terms-of-service", label: "Terms" },
] as const

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-6 text-sm text-muted-foreground sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p>iloveimage · Fast image tools that run in your browser.</p>
          <nav aria-label="Site information" className="flex flex-wrap gap-x-4 gap-y-2">
            {LEGAL_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <nav aria-label="All image tools" className="flex flex-wrap gap-x-4 gap-y-2">
          {TOOL_DEFINITIONS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="transition-colors hover:text-foreground"
            >
              {tool.title}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  )
}
