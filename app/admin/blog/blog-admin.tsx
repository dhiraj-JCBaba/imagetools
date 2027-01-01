"use client"

import { useEffect, useState } from "react"

type Faq = { question: string; answer: string }
type StoredImage = { id: string; url: string; thumbnailUrl: string; originalUrl: string; alt: string; prompt: string; originalFilename: string; mimeType: string; width: number; height: number; placeAfter: string | number | null; paths: { original: string; display: string; thumbnail: string } }
type UploadState = {
  phase: "idle" | "uploading" | "processing" | "success" | "error"
  fileName: string
  progress: number
  message: string
}
type Post = {
  _id?: string
  title: string; slug: string; description: string; excerpt: string; category: string
  targetKeyword: string; metaTitle: string; readingTime: number; body: string; faqs: Faq[]
  imagePrompt: string; imageUrl: string; imageAlt: string; imageMetadata: Record<string, unknown>; postId: string; images: StoredImage[]
  status: "draft" | "published"; publishedAt: string | null
}
const emptyPost = (): Post => ({ title: "", slug: "", description: "", excerpt: "", category: "", targetKeyword: "", metaTitle: "", readingTime: 1, body: "", faqs: [], imagePrompt: "", imageUrl: "", imageAlt: "", imageMetadata: {}, postId: crypto.randomUUID(), images: [], status: "draft", publishedAt: null })
const text = (value: unknown) => typeof value === "string" ? value : ""
const idleUpload: UploadState = { phase: "idle", fileName: "", progress: 0, message: "" }
const MAX_IMAGE_BYTES = 12 * 1024 * 1024

export function BlogAdmin() {
  const [posts, setPosts] = useState<Post[]>([])
  const [post, setPost] = useState<Post>(emptyPost)
  const [paste, setPaste] = useState("")
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [uploadState, setUploadState] = useState<UploadState>(idleUpload)
  const uploadBusy = uploadState.phase === "uploading" || uploadState.phase === "processing"

  useEffect(() => {
    fetch("/api/admin/blog").then(async (response) => {
      if (!response.ok) throw new Error("Could not load saved posts. Check MongoDB configuration.")
      setPosts(await response.json())
    }).catch((reason: Error) => setError(reason.message))
  }, [])

  function update<K extends keyof Post>(key: K, value: Post[K]) {
    setPost((current) => ({ ...current, [key]: value }))
  }

  async function importDraft() {
    setError(""); setMessage("")
    try {
      const payload = JSON.parse(paste)
      if (payload?.format !== "dhroopai-blog-copy") throw new Error('This JSON is not a DhroopAI blog copy (format must be "dhroopai-blog-copy").')
      if (payload?.version !== 1) throw new Error(`Unsupported DhroopAI blog copy version: ${String(payload?.version ?? "missing")}.`)
      const source = payload.post ?? payload.data ?? payload
      if (!source || typeof source !== "object" || Array.isArray(source)) throw new Error("The copy does not contain a post object.")
      if (!text(source.title).trim() || !text(source.slug).trim() || !text(source.body).trim()) throw new Error("The copy must include title, slug, and body.")
      const image = source.image && typeof source.image === "object" ? source.image : {}
      const metadata = source.imageMetadata ?? image.metadata ?? {}
      const postId = crypto.randomUUID()
      const imported: Post = {
        ...emptyPost(), postId, title: text(source.title), slug: text(source.slug),
        description: text(source.description), excerpt: text(source.excerpt),
        category: text(source.category), targetKeyword: text(source.targetKeyword),
        metaTitle: text(source.metaTitle), readingTime: Number(source.readingTime) || 1,
        body: text(source.body),
        faqs: Array.isArray(source.faqs) ? source.faqs.filter((faq: any) => faq && typeof faq.question === "string" && typeof faq.answer === "string").map((faq: any) => ({ question: faq.question, answer: faq.answer })) : [],
        imagePrompt: text(source.imagePrompt ?? image.prompt),
        imageUrl: "", imageAlt: text(source.imageAlt ?? image.alt),
        imageMetadata: metadata && typeof metadata === "object" && !Array.isArray(metadata) ? metadata : {}, images: [],
        status: "draft", publishedAt: null,
      }
      setPost(imported)
      const response = await fetch("/api/admin/blog/import", { method: "POST", headers: { "Content-Type": "application/json", "x-post-id": postId }, body: JSON.stringify(payload) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error ?? "Could not import images.")
      setPost((current) => ({ ...current, images: result.images ?? [], imageUrl: result.images?.[0]?.url ?? "", imageAlt: result.images?.[0]?.alt ?? current.imageAlt }))
      setMessage(["Imported into the editor as a draft. Review it, then save or publish explicitly.", ...(result.warnings ?? [])].join(" "))
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Invalid JSON.")
    }
  }

  async function save(status: "draft" | "published") {
    setError(""); setMessage("")
    const response = await fetch("/api/admin/blog", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...post, status, publishedAt: status === "published" ? post.publishedAt ?? new Date().toISOString() : null }) })
    const result = await response.json()
    if (!response.ok) { setError(result.error ?? "Save failed."); return }
    setPost(result); setMessage(status === "published" ? "Post published." : "Draft saved.")
    const refreshed = await fetch("/api/admin/blog")
    if (refreshed.ok) setPosts(await refreshed.json())
  }

  async function uploadImage(file?: File) {
    if (!file) return
    setError("")
    setMessage("")

    if (!new Set(["image/jpeg", "image/png", "image/webp"]).has(file.type)) {
      setUploadState({
        phase: "error",
        fileName: file.name,
        progress: 0,
        message: "Choose a JPEG, PNG, or WebP image.",
      })
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setUploadState({
        phase: "error",
        fileName: file.name,
        progress: 0,
        message: "This image is over the 12 MB upload limit.",
      })
      return
    }

    const postId = post.postId
    setUploadState({
      phase: "uploading",
      fileName: file.name,
      progress: 0,
      message: "Sending image to the server…",
    })

    try {
      const form = new FormData()
      form.set("file", file)
      form.set("postId", postId)
      form.set("alt", post.imageAlt)

      const result = await new Promise<StoredImage>((resolve, reject) => {
        const request = new XMLHttpRequest()
        request.open("POST", "/api/admin/blog/images")
        request.upload.addEventListener("progress", (event) => {
          if (!event.lengthComputable) return
          const progress = Math.round((event.loaded / event.total) * 100)
          setUploadState({
            phase: progress >= 100 ? "processing" : "uploading",
            fileName: file.name,
            progress,
            message:
              progress >= 100
                ? "Upload received. Optimizing and saving image variants…"
                : "Sending image to the server…",
          })
        })
        request.upload.addEventListener("load", () => {
          setUploadState({
            phase: "processing",
            fileName: file.name,
            progress: 100,
            message: "Upload received. Optimizing and saving image variants…",
          })
        })
        request.addEventListener("load", () => {
          let response: { error?: string } & Partial<StoredImage> = {}
          try {
            response = JSON.parse(request.responseText)
          } catch {
            response = {}
          }

          if (request.status === 413) {
            reject(
              new Error(
                file.size > 4.5 * 1024 * 1024
                  ? "Vercel rejected this image at its 4.5 MB function request limit. Use a smaller image or switch to direct-to-storage uploads."
                  : "The upload was rejected because it exceeds the server request limit."
              )
            )
            return
          }
          if (request.status < 200 || request.status >= 300) {
            reject(new Error(response.error ?? "Image upload failed."))
            return
          }
          if (!response.id || !response.url || !response.thumbnailUrl) {
            reject(new Error("The server returned an incomplete image record."))
            return
          }
          resolve(response as StoredImage)
        })
        request.addEventListener("error", () =>
          reject(new Error("Network error while uploading the image."))
        )
        request.addEventListener("abort", () =>
          reject(new Error("Image upload was cancelled."))
        )
        request.send(form)
      })

      setPost((current) =>
        current.postId === postId
          ? { ...current, images: [...current.images, result] }
          : current
      )
      setUploadState({
        phase: "success",
        fileName: file.name,
        progress: 100,
        message: `Uploaded and optimized (${result.width} × ${result.height}).`,
      })
      setMessage("Image variants are ready. Save the post to keep this image attached.")
    } catch (reason) {
      setUploadState({
        phase: "error",
        fileName: file.name,
        progress: 0,
        message: reason instanceof Error ? reason.message : "Image upload failed.",
      })
    }
  }

  async function removePost() {
    if (!post.slug || !window.confirm("Delete this post and its stored images?")) return
    const response = await fetch(`/api/admin/blog/${encodeURIComponent(post.slug)}`, { method: "DELETE" })
    if (!response.ok) { const result = await response.json(); setError(result.error ?? "Delete failed."); return }
    setPost(emptyPost()); setPosts((items) => items.filter((item) => item.slug !== post.slug)); setMessage("Post and its stored images were deleted.")
  }

  async function removeImage(image: StoredImage) {
    const response = await fetch(`/api/admin/blog/images?slug=${encodeURIComponent(post.slug)}&id=${encodeURIComponent(image.id)}`, { method: "DELETE" })
    if (!response.ok) { const result = await response.json(); setError(result.error ?? "Image delete failed."); return }
    update("images", post.images.filter((item) => item.id !== image.id))
    setMessage("Image variants were deleted from Supabase Storage.")
  }

  return <main className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[18rem_1fr]">
    <aside className="space-y-4"><h1 className="text-2xl font-semibold">Blog Admin</h1><button disabled={uploadBusy} className="rounded-lg border px-4 py-2 disabled:opacity-50" onClick={() => { setPost(emptyPost()); setMessage("") }}>New post</button><ul className="space-y-2">{posts.map((item) => <li key={item.slug}><button disabled={uploadBusy} className="text-left hover:text-primary disabled:opacity-50" onClick={() => setPost(item)}>{item.title} <span className="text-muted-foreground">({item.status})</span></button></li>)}</ul></aside>
    <section className="space-y-8">
      <section className="space-y-3 rounded-2xl border bg-card p-5"><h2 className="text-xl font-semibold">Import blog</h2><p className="text-sm text-muted-foreground">Paste the copied DhroopAI JSON. Import opens it here for review and does not save or publish it.</p><textarea className="min-h-36 w-full rounded-lg border bg-background p-3 font-mono text-sm" value={paste} onChange={(event) => setPaste(event.target.value)} placeholder="Paste DhroopAI blog-copy JSON"/><button className="rounded-lg border px-4 py-2" onClick={importDraft}>Import into editor</button></section>
      <section className="space-y-4 rounded-2xl border bg-card p-5"><h2 className="text-xl font-semibold">Edit post</h2>
        {(["title", "slug", "description", "excerpt", "category", "targetKeyword", "metaTitle", "imagePrompt", "imageUrl", "imageAlt"] as const).map((key) => <label key={key} className="grid gap-1 text-sm capitalize">{key}<input className="rounded-lg border bg-background px-3 py-2" value={post[key]} onChange={(event) => update(key, event.target.value)} /></label>)}
        <label className="grid gap-1 text-sm">Reading time (minutes)<input className="rounded-lg border bg-background px-3 py-2" type="number" min={1} value={post.readingTime} onChange={(event) => update("readingTime", Number(event.target.value))}/></label>
        <label className="grid gap-1 text-sm">Body<textarea className="min-h-80 rounded-lg border bg-background p-3" value={post.body} onChange={(event) => update("body", event.target.value)}/></label>
        <div className="space-y-3 rounded-xl border bg-background p-4">
          <label className="grid gap-2 text-sm font-medium">
            Upload blog image
            <span className="text-xs font-normal text-muted-foreground">
              JPEG, PNG, or WebP · up to 12 MB
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploadBusy}
              onChange={(event) => {
                void uploadImage(event.currentTarget.files?.[0])
                event.currentTarget.value = ""
              }}
              className="block w-full cursor-pointer rounded-lg border border-input bg-card px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1.5 file:font-medium file:text-primary-foreground"
            />
          </label>
          {uploadState.phase !== "idle" && (
            <div
              className={`space-y-2 rounded-lg border p-3 text-sm ${
                uploadState.phase === "error"
                  ? "border-destructive/40 bg-destructive/5 text-destructive"
                  : uploadState.phase === "success"
                    ? "border-emerald-500/30 bg-emerald-500/5 text-foreground"
                    : "border-primary/30 bg-primary/5 text-foreground"
              }`}
              aria-live={uploadState.phase === "error" ? "assertive" : "polite"}
              role={uploadState.phase === "error" ? "alert" : "status"}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium">
                  {uploadState.phase === "uploading" && "Uploading"}
                  {uploadState.phase === "processing" && "Processing image"}
                  {uploadState.phase === "success" && "Upload complete"}
                  {uploadState.phase === "error" && "Upload failed"}
                </span>
                {(uploadState.phase === "uploading" || uploadState.phase === "processing") && (
                  <span>{uploadState.progress}%</span>
                )}
              </div>
              <p className="break-all text-xs text-muted-foreground">
                {uploadState.fileName}
              </p>
              {(uploadState.phase === "uploading" || uploadState.phase === "processing") && (
                <div
                  role="progressbar"
                  aria-label={`Uploading ${uploadState.fileName}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={uploadState.progress}
                  className="h-2 overflow-hidden rounded-full bg-muted"
                >
                  <div
                    className="h-full rounded-full bg-primary transition-[width] duration-200"
                    style={{ width: `${uploadState.progress}%` }}
                  />
                </div>
              )}
              <p className="text-xs">{uploadState.message}</p>
            </div>
          )}
        </div>
        {post.images.map((image) => <div key={image.id} className="flex items-center gap-3 rounded-lg border p-3"><img src={image.thumbnailUrl} alt={image.alt} className="size-16 rounded object-cover"/><span className="text-sm">{image.originalFilename} · {image.width}×{image.height}</span>{post._id && <button className="ml-auto text-sm text-destructive" onClick={() => void removeImage(image)}>Delete image</button>}</div>)}
        <label className="grid gap-1 text-sm">Image metadata (JSON)<textarea className="min-h-20 rounded-lg border bg-background p-3 font-mono" value={JSON.stringify(post.imageMetadata, null, 2)} onChange={(event) => { try { update("imageMetadata", JSON.parse(event.target.value)) } catch { /* keep the last valid value while typing */ } }}/></label>
        <div className="space-y-3"><h3 className="font-medium">FAQs</h3>{post.faqs.map((faq, index) => <div className="grid gap-2" key={index}><input className="rounded-lg border bg-background px-3 py-2" placeholder="Question" value={faq.question} onChange={(event) => update("faqs", post.faqs.map((item, i) => i === index ? { ...item, question: event.target.value } : item))}/><textarea className="rounded-lg border bg-background p-3" placeholder="Answer" value={faq.answer} onChange={(event) => update("faqs", post.faqs.map((item, i) => i === index ? { ...item, answer: event.target.value } : item))}/></div>)}<button className="rounded-lg border px-3 py-2" onClick={() => update("faqs", [...post.faqs, { question: "", answer: "" }])}>Add FAQ</button></div>
        {error && <p role="alert" className="text-destructive">{error}</p>}{message && <p role="status" className="text-muted-foreground">{message}</p>}
        <div className="flex flex-wrap gap-3"><button disabled={uploadBusy} className="rounded-lg border px-4 py-2 disabled:opacity-50" onClick={() => save("draft")}>Save draft</button><button disabled={uploadBusy} className="rounded-lg bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50" onClick={() => save("published")}>Publish</button>{post.slug && <button disabled={uploadBusy} className="rounded-lg border border-destructive px-4 py-2 text-destructive disabled:opacity-50" onClick={() => void removePost()}>Delete post and images</button>}</div>
      </section>
    </section>
  </main>
}
