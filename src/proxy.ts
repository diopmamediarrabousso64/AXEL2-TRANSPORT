import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

// Rate limiting storage
const rateLimit = new Map<string, { count: number; resetTime: number }>()

const RATE_LIMIT = 100 // requests per window
const WINDOW = 60 * 1000 // 1 minute

function getRateLimitKey(req: NextRequest): string {
  const ip = (req as any).ip || req.headers.get('x-forwarded-for') || 'anonymous'
  return ip
}

function checkRateLimit(key: string): boolean {
  const now = Date.now()
  const record = rateLimit.get(key)

  if (!record || now > record.resetTime) {
    rateLimit.set(key, { count: 1, resetTime: now + WINDOW })
    return true
  }

  if (record.count >= RATE_LIMIT) {
    return false
  }

  record.count++
  return true
}

export function proxy(req: NextRequest) {
  // Rate limiting for API routes
  if (req.nextUrl.pathname.startsWith('/api')) {
    const key = getRateLimitKey(req)

    if (!checkRateLimit(key)) {
      return new NextResponse('Too Many Requests', {
        status: 429,
        headers: {
          'Retry-After': '60',
          'X-RateLimit-Limit': RATE_LIMIT.toString(),
          'X-RateLimit-Remaining': '0',
        }
      })
    }
  }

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
      img-src 'self' data: https://z-cdn.chatglm.cn;
      connect-src 'self' ws:;
    `
    : `
      default-src 'self';
      script-src 'self' 'unsafe-inline' 'unsafe-eval';
      style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
      font-src 'self' https://fonts.gstatic.com;
      img-src 'self' data: https://z-cdn.chatglm.cn;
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
