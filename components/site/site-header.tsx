import Link from "next/link"
import Image from "next/image"

import { TOOL_DEFINITIONS } from "@/components/site/tool-data"
import { ThemeToggle } from "@/components/site/theme-toggle"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-3 rounded-lg focus:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Image
            src="/iloveimage-mark.png"
            alt=""
            width={40}
            height={40}
            priority
            className="size-10 rounded-xl bg-white object-contain"
          />
          <div className="min-w-0">
            <div className="truncate text-lg font-semibold tracking-tight text-foreground">
              iloveimage
            </div>
            <div className="text-sm text-muted-foreground">
              Free image tools, right in your browser.
            </div>
          </div>
        </Link>

        <nav
          aria-label="Quick access"
          className="hidden items-center gap-1 md:flex"
        >
          {TOOL_DEFINITIONS.slice(0, 4).map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {tool.title}
            </Link>
          ))}
          <Link
            href="/blog"
            className="rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            Blog
          </Link>
        </nav>
        <ThemeToggle />
      </div>
    </header>
  )
}
