import type { Metadata } from "next"
import { Fragment } from "react"
import Image from "next/image"
import Link from "next/link"

import { PageShell } from "@/components/site/page-shell"
import { getPublishedPost } from "@/lib/blog"
import { createPageMetadata, getCanonicalUrl } from "@/lib/site-metadata"

type Props = { params: Promise<{ slug: string }> }

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getPublishedPost(slug)
  if (!post) return { title: "Article | iloveimage Blog" }
  const title = post.metaTitle || `${post.title} | iloveimage Blog`
  const description = post.description || post.excerpt || post.title
  const metadata = createPageMetadata({
    title,
    description,
    path: `/blog/${encodeURIComponent(post.slug)}`,
  })
  const image = post.images?.find((item) => item.placeAfter === null)?.url || post.imageUrl || undefined
  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      type: "article",
      publishedTime: post.publishedAt ?? undefined,
      modifiedTime: post.updatedAt || undefined,
      images: image ? [{ url: image, alt: post.images?.[0]?.alt || post.imageAlt || post.title }] : metadata.openGraph?.images,
    },
    twitter: {
      ...metadata.twitter,
      images: image ? [image] : metadata.twitter?.images,
    },
  }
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
  const heroImage = (post.images ?? []).find((image) => image.placeAfter === null) ?? null
  const articleData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description || post.excerpt,
    mainEntityOfPage: getCanonicalUrl(`/blog/${encodeURIComponent(post.slug)}`),
    ...(post.publishedAt ? { datePublished: post.publishedAt } : {}),
    ...(post.updatedAt ? { dateModified: post.updatedAt } : {}),
    ...(heroImage?.url || post.imageUrl ? { image: heroImage?.url || post.imageUrl } : {}),
  }
  return (
    <PageShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleData).replace(/</g, "\\u003c") }} />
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
        {(heroImage?.url || (!(post.images ?? []).length && post.imageUrl)) && (
          <Image
            src={heroImage?.url || post.imageUrl}
            alt={heroImage?.alt || post.imageAlt}
            width={1200}
            height={675}
            unoptimized
            className="aspect-video w-full rounded-2xl border object-cover"
          />
        )}
        {post.excerpt && <p className="text-lg leading-8 text-muted-foreground">{post.excerpt}</p>}
        <div className="space-y-5 text-base leading-8 text-foreground">{post.body.split(/\n\s*\n/).map((paragraph, index) => <Fragment key={index}><p className="whitespace-pre-wrap">{paragraph}</p>{(post.images ?? []).filter((image) => image.id !== heroImage?.id && (image.placeAfter === index || image.placeAfter === String(index) || (typeof image.placeAfter === "string" && image.placeAfter === paragraph))).map((image) => <figure key={image.id} className="space-y-2"><Image src={image.url} alt={image.alt} width={image.width} height={image.height} unoptimized className="h-auto w-full rounded-2xl border"/><figcaption className="text-sm text-muted-foreground">{image.alt}</figcaption></figure>)}</Fragment>)}</div>
        {post.faqs.length > 0 && <section className="space-y-5 border-t pt-6"><h2 className="text-2xl font-semibold">FAQs</h2>{post.faqs.map((faq, index) => <div key={`${index}-${faq.question}`}><h3 className="font-semibold">{faq.question}</h3><p className="mt-1 whitespace-pre-wrap text-muted-foreground">{faq.answer}</p></div>)}</section>}
      </article>
    </PageShell>
  )
}
