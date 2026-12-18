import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

import { PageHero } from "@/components/site/page-hero"
import { PageShell } from "@/components/site/page-shell"
import { getPublishedPosts } from "@/lib/blog"
import { createPageMetadata } from "@/lib/site-metadata"

export const dynamic = "force-dynamic"

export const metadata: Metadata = createPageMetadata({
  title: "Blog | iloveimage",
  description: "Guides and tips for working with images using iloveimage tools.",
  path: "/blog",
})

export default async function BlogPage() {
  const posts = await getPublishedPosts()
  return (
    <PageShell>
      <PageHero title="Blog" description="Guides and tips for working with images." />
      <section aria-label="Published articles" className="grid gap-5 md:grid-cols-2">
        {posts?.map((post) => (
          <article key={post.slug} className="rounded-2xl border bg-card p-6 shadow-sm">
            {(post.images?.[0]?.thumbnailUrl || post.imageUrl) && (
              <Image
                src={post.images?.[0]?.thumbnailUrl || post.imageUrl}
                alt={post.images?.[0]?.alt || post.imageAlt}
                width={1200}
                height={675}
                unoptimized
                className="mb-5 aspect-video w-full rounded-xl object-cover"
              />
            )}
            <h2 className="text-xl font-semibold tracking-tight">
              <Link className="hover:text-primary" href={`/blog/${encodeURIComponent(post.slug)}`}>
                {post.title}
              </Link>
            </h2>
            {post.publishedAt && (
              <time className="mt-2 block text-sm text-muted-foreground" dateTime={post.publishedAt}>
                {new Date(post.publishedAt).toLocaleDateString("en", { dateStyle: "long", timeZone: "UTC" })}
              </time>
            )}
            {(post.excerpt || post.description) && <p className="mt-3 leading-7 text-muted-foreground">{post.excerpt || post.description}</p>}
          </article>
        ))}
        {posts?.length === 0 && (
          <p className="text-muted-foreground">No published posts yet.</p>
        )}
        {posts === null && (
          <p className="text-muted-foreground">
            Articles are temporarily unavailable. Please try again later.
          </p>
        )}
      </section>
    </PageShell>
  )
}
