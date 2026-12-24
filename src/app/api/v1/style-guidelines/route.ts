import type { NextRequest } from "next/server"

import { zStyleGuidelineWrite } from "@/api/generated/zod.gen"
import { getAuthenticatedUserId } from "@/server/backendSession"
import { getStyleGuidelineAccess, listStyleGuidelines, saveStyleGuideline } from "@/server/styleGuidelineDatabase"

export const dynamic = "force-dynamic"
const noStore = { "Cache-Control": "no-store" }
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu

export async function GET(request: NextRequest) {
  const actorId = getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  try {
    const access = await getStyleGuidelineAccess(actorId)
    if (access !== "ok") return new Response(null, { status: access === "unauthorized" ? 401 : 403, headers: noStore })
    return Response.json(await listStyleGuidelines(), { headers: noStore })
  } catch (error) {
    console.error("Next.js style guideline list failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}

export async function POST(request: NextRequest) {
  const actorId = getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const csrfCookie = request.cookies.get("brygge_csrf")?.value
  const csrfHeader = request.headers.get("x-csrf-token")
  if (!csrfCookie || csrfCookie !== csrfHeader) return new Response(null, { status: 403, headers: noStore })
  let body: unknown
  try { body = await request.json() } catch { return new Response(null, { status: 400, headers: noStore }) }
  const parsed = zStyleGuidelineWrite.safeParse(body)
  if (!parsed.success || !parsed.data.name.trim()) return new Response(null, { status: 400, headers: noStore })
  try {
    const access = await getStyleGuidelineAccess(actorId, true)
    if (access !== "ok") return new Response(null, { status: access === "unauthorized" ? 401 : 403, headers: noStore })
    const result = await saveStyleGuideline(undefined, parsed.data.name.trim(), parsed.data.beverageType)
    if (result === "conflict") return new Response(null, { status: 409, headers: noStore })
    return Response.json(result, { status: 201, headers: noStore })
  } catch (error) {
    console.error("Next.js style guideline creation failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
