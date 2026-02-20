import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function proxy(req: NextRequest) {
  const response = NextResponse.next()

  // CORS config
  const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(",") || ["http://localhost:3000"]
  const origin = req.headers.get("origin")
  if (origin && allowedOrigins.includes(origin)) {
    response.headers.set("Access-Control-Allow-Origin", origin)
  }
  response.headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
  response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization")
  response.headers.set("Access-Control-Max-Age", "86400")

  // Handle preflight requests
  if (req.method === "OPTIONS") {
    return new NextResponse(null, { status: 200, headers: response.headers })
  }

  // Content Security Policy
  const isDev = process.env.NODE_ENV === "development"

  const csp = isDev
    ? `
      default-src 'self';
      script-src 'self' 'unsafe-inline' 'unsafe-eval';
      style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
      font-src 'self' https://fonts.gstatic.com;
      connect-src 'self' ws:;
    `
    : `
      default-src 'self';
      script-src 'self';
      style-src 'self';
      font-src 'self';
      connect-src 'self';
    `

  response.headers.set("Content-Security-Policy", csp.replace(/\n/g, ""))

  return response
}

export const config = {
  matcher: [
    "/api/:path*",
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
}
