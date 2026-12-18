import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

import { PageShell } from "@/components/site/page-shell"
import { getPublishedPost } from "@/lib/blog"
import { createPageMetadata } from "@/lib/site-metadata"

type Props = { params: Promise<{ slug: string }> }

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getPublishedPost(slug)
  if (!post) return { title: "Article | iloveimage Blog" }
  return createPageMetadata({
    title: `${post.title} | iloveimage Blog`,
    description: post.excerpt || post.title,
    path: `/blog/${encodeURIComponent(post.slug)}`,
  })
}

export default async function BlogArticlePage({ params }: Props) {
  const { slug } = await params
  const post = await getPublishedPost(slug)
  if (!post) {
    return (
      <PageShell>
        <article className="mx-auto w-full max-w-3xl space-y-4">
          <Link href="/blog" className="text-sm text-muted-foreground hover:text-foreground">
            ← All articles
          </Link>
          <h1 className="text-3xl font-semibold tracking-tight">Article unavailable</h1>
          <p className="text-muted-foreground">
            This article could not be loaded right now. Please try again later.
          </p>
        </article>
      </PageShell>
    )
  }
  return (
    <PageShell>
      <article className="mx-auto w-full max-w-3xl space-y-7">
        <Link href="/blog" className="text-sm text-muted-foreground hover:text-foreground">
          ← All articles
        </Link>
        <header className="space-y-4">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{post.title}</h1>
          {post.publishedAt && (
            <time className="block text-sm text-muted-foreground" dateTime={post.publishedAt}>
              {new Date(post.publishedAt).toLocaleDateString("en", { dateStyle: "long", timeZone: "UTC" })}
            </time>
          )}
        </header>
        {post.imageUrl && (
          <Image
            src={post.imageUrl}
            alt={post.imageAlt}
            width={1200}
            height={675}
            unoptimized
            className="aspect-video w-full rounded-2xl border object-cover"
          />
        )}
        {post.excerpt && <p className="text-lg leading-8 text-muted-foreground">{post.excerpt}</p>}
        <div className="whitespace-pre-wrap text-base leading-8 text-foreground">{post.content}</div>
      </article>
    </PageShell>
  )
}
