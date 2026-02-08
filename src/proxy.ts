import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"
import { redis } from "./lib/cache"
import type { NextRequestWithAuth } from "next-auth/middleware"

// Rate limit config: 100 requests per minute
const RATE_LIMIT = 100
const WINDOW_SIZE = 60

export default withAuth(
    async function middleware(req: NextRequestWithAuth) {
        const token = req.nextauth.token
        const path = req.nextUrl.pathname

        // ✅ IP récupérée depuis les headers (compatible prod / Vercel / proxy)
        const ip =
            req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
            req.headers.get("x-real-ip") ||
            "127.0.0.1"

        // ✅ Rate limiting uniquement pour l’API
        if (path.startsWith("/api/")) {
            try {
                const key = `rate_limit:${ip}`
                const current = await redis.incr(key)

                if (current === 1) {
                    await redis.expire(key, WINDOW_SIZE)
                }

                if (current > RATE_LIMIT) {
                    return new NextResponse("Trop de requêtes", { status: 429 })
                }
            } catch (err) {
                // Fail open if Redis is down
                console.error("Rate limit error:", err)
            }
        }

        // ✅ Protection ADMIN
        if (path.startsWith("/admin") && token?.role !== "ADMIN") {
            return NextResponse.redirect(new URL("/", req.url))
        }

        // ✅ Protection DRIVER
        if (
            path.startsWith("/driver") &&
            token?.role !== "DRIVER" &&
            token?.role !== "ADMIN"
        ) {
            return NextResponse.redirect(new URL("/", req.url))
        }

        return NextResponse.next()
    },
    {
        callbacks: {
            authorized: ({ token, req }) => {
                // Routes publiques
                if (
                    req.nextUrl.pathname.startsWith("/api/auth") ||
                    req.nextUrl.pathname === "/login"
                ) {
                    return true
                }

                return !!token
            },
        },
    }
)

export const config = {
    matcher: [
        "/admin/:path*",
        "/driver/:path*",
        "/client/:path*",
        "/profile/:path*",
        "/api/:path*",
    ],
}
