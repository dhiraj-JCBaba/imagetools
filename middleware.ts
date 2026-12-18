import { NextRequest, NextResponse } from "next/server"

export function middleware(request: NextRequest) {
  const password = process.env.BLOG_ADMIN_PASSWORD
  const authorization = request.headers.get("authorization") ?? ""
  const expected = `Basic ${btoa(`admin:${password ?? ""}`)}`
  if (password && authorization === expected) return NextResponse.next()
  return new NextResponse("Admin authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="iloveimage Admin"' },
  })
}

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] }
