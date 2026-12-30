import type { NextRequest } from "next/server"

import { getAuthenticatedUserId } from "@/server/backendSession"
import { chooseProfilePicture } from "@/server/profilePictureDatabase"

export const dynamic = "force-dynamic"

export async function PUT(request: NextRequest) {
  const userId = await getAuthenticatedUserId(request)
  if (!userId) return new Response(null, { status: 401, headers: { "Cache-Control": "no-store" } })
  const csrfCookie = request.cookies.get("brygge_csrf")?.value
  const csrfHeader = request.headers.get("x-csrf-token")
  if (!csrfCookie || !csrfHeader || csrfCookie !== csrfHeader) return new Response(null, { status: 403 })

  let source: unknown
  try {
    source = (await request.json() as { source?: unknown }).source
  } catch {
    return new Response(null, { status: 400 })
  }
  if (source !== "CUSTOM" && source !== "NONE") return new Response(null, { status: 400 })
  try {
    const result = await chooseProfilePicture(userId, source)
    return new Response(null, { status: result === "ok" ? 204 : result === "missing" ? 409 : 401, headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    console.error("Next.js profile picture selection failed", error)
    return new Response(null, { status: 503 })
  }
}
