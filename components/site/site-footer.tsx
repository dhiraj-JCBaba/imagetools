import Link from "next/link"

import { TOOL_DEFINITIONS } from "@/components/site/tool-data"

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>iloveimage · Fast image tools that run in your browser.</p>
        <nav
          aria-label="All image tools"
          className="flex flex-wrap gap-x-4 gap-y-2"
        >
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
