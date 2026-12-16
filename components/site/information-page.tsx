import type { ReactNode } from "react"

import { PageHero } from "@/components/site/page-hero"
import { PageShell } from "@/components/site/page-shell"
import { Separator } from "@/components/ui/separator"

type InformationPageProps = {
  title: string
  description: string
  children: ReactNode
}

export function InformationPage({
  title,
  description,
  children,
}: InformationPageProps) {
  return (
    <PageShell>
      <PageHero title={title} description={description} />
      <Separator />
      <article className="max-w-3xl space-y-6 text-sm leading-7 text-muted-foreground [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-foreground [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2">
        {children}
      </article>
    </PageShell>
  )
}
