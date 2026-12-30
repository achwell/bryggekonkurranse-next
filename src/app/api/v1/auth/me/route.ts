import type { NextRequest } from "next/server"

import type { ProfileFieldsRequest } from "@/api/generated/types.gen"
import { getAuthenticatedUserId } from "@/server/backendSession"
import { getCurrentProfile, updateCurrentProfile } from "@/server/profileDatabase"

export const dynamic = "force-dynamic"

const unauthorized = () => new Response(null, { status: 401, headers: { "Cache-Control": "no-store" } })

export async function GET(request: NextRequest) {
  const userId = await getAuthenticatedUserId(request)
  if (!userId) return unauthorized()
  try {
    const profile = await getCurrentProfile(userId)
    return profile ? Response.json(profile, { headers: { "Cache-Control": "no-store" } }) : unauthorized()
  } catch (error) {
    console.error("Next.js profile lookup failed", error)
    return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } })
  }
}

export async function PUT(request: NextRequest) {
  const userId = await getAuthenticatedUserId(request)
  if (!userId) return unauthorized()
  const csrfCookie = request.cookies.get("brygge_csrf")?.value
  const csrfHeader = request.headers.get("x-csrf-token")
  if (!csrfCookie || !csrfHeader || csrfCookie !== csrfHeader) return new Response(null, { status: 403 })

  let fields: ProfileFieldsRequest
  try {
    fields = await request.json()
    if (!fields || typeof fields !== "object" || Array.isArray(fields)) return new Response(null, { status: 400 })
  } catch {
    return new Response(null, { status: 400 })
  }

  try {
    const status = await updateCurrentProfile(userId, fields)
    return new Response(null, { status, headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    console.error("Next.js profile update failed", error)
    return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } })
  }
}
