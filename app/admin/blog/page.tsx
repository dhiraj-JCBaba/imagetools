import { BlogAdmin } from "./blog-admin"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Blog Admin | iloveimage",
  robots: { index: false, follow: false, noarchive: true },
}

export const dynamic = "force-dynamic"

export default function AdminBlogPage() {
  return <BlogAdmin />
}
