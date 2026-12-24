import type { NextRequest } from "next/server"

import { clearSessionCookieHeader, isSecureRequest } from "@/server/backendSession"

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  const csrfCookie = request.cookies.get("brygge_csrf")?.value
  const csrfHeader = request.headers.get("x-csrf-token")
  if (!csrfCookie || !csrfHeader || csrfCookie !== csrfHeader) return new Response(null, { status: 403 })
  return new Response(null, {
    status: 204,
    headers: { "Cache-Control": "no-store", "Set-Cookie": clearSessionCookieHeader(isSecureRequest(request)) },
  })
}
