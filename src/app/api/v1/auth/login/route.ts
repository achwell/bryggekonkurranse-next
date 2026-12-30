import type { NextRequest } from "next/server"

import { authenticateLocalAccount } from "@/server/authDatabase"
import { isSecureRequest, nextSessionCookieHeader } from "@/server/backendSession"

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  const csrfCookie = request.cookies.get("brygge_csrf")?.value
  const csrfHeader = request.headers.get("x-csrf-token")
  if (!csrfCookie || !csrfHeader || csrfCookie !== csrfHeader) return new Response(null, { status: 403 })

  let form: URLSearchParams
  try {
    form = new URLSearchParams(await request.text())
  } catch {
    return new Response(null, { status: 400 })
  }
  const email = form.get("email")
  const password = form.get("password")
  if (!email || !password) return new Response(null, { status: 400 })

  let account: Awaited<ReturnType<typeof authenticateLocalAccount>>
  try {
    account = await authenticateLocalAccount(email, password)
  } catch (error) {
    console.error("Next.js local account authentication failed", error)
    return new Response(null, { status: 503 })
  }
  if (!account) return new Response(null, { status: 401 })

  return new Response(null, {
    status: 204,
    headers: { "Cache-Control": "no-store", "Set-Cookie": nextSessionCookieHeader(account.userId, account.credentialStamp, isSecureRequest(request)) },
  })
}
