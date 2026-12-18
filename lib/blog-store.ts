import "server-only"

import { MongoClient, ObjectId, type Collection } from "mongodb"
import type { StoredBlogImage } from "@/lib/blog-images"

export type BlogFaq = { question: string; answer: string }
export type BlogPost = {
  _id?: string
  title: string
  slug: string
  description: string
  excerpt: string
  category: string
  targetKeyword: string
  metaTitle: string
  readingTime: number
  body: string
  faqs: BlogFaq[]
  postId: string
  images: StoredBlogImage[]
  imagePrompt: string
  imageUrl: string
  imageAlt: string
  imageMetadata: Record<string, unknown>
  status: "draft" | "published"
  createdAt: string
  updatedAt: string
  publishedAt: string | null
}

type BlogDocument = Omit<BlogPost, "_id"> & { _id?: ObjectId }
const globalForMongo = globalThis as typeof globalThis & { blogMongo?: Promise<MongoClient> }

async function collection(): Promise<Collection<BlogDocument>> {
  const uri = process.env.MONGODB_URI
  const database = process.env.MONGODB_DATABASE
  if (!uri || !database) throw new Error("MONGODB_URI and MONGODB_DATABASE must be configured")
  globalForMongo.blogMongo ??= new MongoClient(uri).connect()
  return (await globalForMongo.blogMongo).db(database).collection<BlogDocument>("blog_posts")
}

function serialize(document: BlogDocument): BlogPost {
  const { _id, ...post } = document
  return {
    ...post,
    _id: _id?.toString(),
    faqs: post.faqs ?? [],
    images: post.images ?? [],
    imageUrl: post.imageUrl ?? "",
    imageAlt: post.imageAlt ?? "",
    imagePrompt: post.imagePrompt ?? "",
    imageMetadata: post.imageMetadata ?? {},
  }
}

export async function listPosts(publishedOnly = false): Promise<BlogPost[]> {
  const rows = await (await collection())
    .find(publishedOnly ? { status: "published" } : {})
    .sort({ updatedAt: -1 })
    .toArray()
  return rows.map(serialize)
}

export async function findPost(slug: string, publishedOnly = false): Promise<BlogPost | null> {
  const row = await (await collection()).findOne({ slug, ...(publishedOnly ? { status: "published" } : {}) })
  return row ? serialize(row) : null
}

export async function savePost(post: BlogPost): Promise<BlogPost> {
  const posts = await collection()
  const now = new Date().toISOString()
  const existing = post._id && ObjectId.isValid(post._id)
    ? await posts.findOne({ _id: new ObjectId(post._id) })
    : await posts.findOne({ slug: post.slug })
  const { _id, ...values } = post
  const next = {
    ...values,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    publishedAt: post.status === "published" ? post.publishedAt ?? now : null,
  }
  await posts.updateOne(existing ? { _id: existing._id } : { slug: post.slug }, { $set: next }, { upsert: !existing })
  return { ...next, _id: existing?._id.toString() }
}

export async function deletePost(slug: string): Promise<BlogPost | null> {
  const posts = await collection()
  const existing = await posts.findOne({ slug })
  if (!existing) return null
  await posts.deleteOne({ _id: existing._id })
  return serialize(existing)
}

export async function getPostImage(slug: string, imageId: string) {
  const posts = await collection()
  const post = await posts.findOne({ slug })
  return post?.images?.find((item) => item.id === imageId) ?? null
}

export async function removePostImage(slug: string, imageId: string) {
  await (await collection()).updateOne({ slug }, { $pull: { images: { id: imageId } } })
}
