import type { NextRequest } from "next/server"

import { zStyleVersionWrite } from "@/api/generated/zod.gen"
import { getAuthenticatedUserId } from "@/server/backendSession"
import { getStyleGuidelineAccess } from "@/server/styleGuidelineDatabase"
import { deleteStyleVersion, getStyleVersionData, styleVersionEtag, updateStyleVersion } from "@/server/styleVersionDatabase"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"
type Context = { params: Promise<{ guidelineId: string; versionId: string }> }
const noStore = { "Cache-Control": "no-store" }
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu

export async function GET(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const { guidelineId, versionId } = await context.params
  if (!uuid.test(guidelineId) || !uuid.test(versionId)) return new Response(null, { status: 400, headers: noStore })
  try {
    const access = await getStyleGuidelineAccess(actorId)
    if (access !== "ok") return new Response(null, { status: access === "unauthorized" ? 401 : 403, headers: noStore })
    const version = await getStyleVersionData(guidelineId, versionId)
    if (!version) return new Response(null, { status: 404, headers: noStore })
    return Response.json(version, { headers: { ...noStore, ETag: styleVersionEtag(version) } })
  } catch (error) {
    console.error("Next.js style version lookup failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}

export async function PUT(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const { guidelineId, versionId } = await context.params
  if (!uuid.test(guidelineId) || !uuid.test(versionId)) return new Response(null, { status: 400, headers: noStore })
  const csrfCookie = request.cookies.get("brygge_csrf")?.value
  const csrfHeader = request.headers.get("x-csrf-token")
  if (!csrfCookie || csrfCookie !== csrfHeader) return new Response(null, { status: 403, headers: noStore })
  let body: unknown
  try { body = await request.json() } catch { return new Response(null, { status: 400, headers: noStore }) }
  const parsed = zStyleVersionWrite.safeParse(body)
  if (!parsed.success) return new Response(null, { status: 400, headers: noStore })
  try {
    const access = await getStyleGuidelineAccess(actorId, true)
    if (access !== "ok") return new Response(null, { status: access === "unauthorized" ? 401 : 403, headers: noStore })
    const result = await updateStyleVersion(guidelineId, versionId, parsed.data, request.headers.get("if-match") ?? undefined)
    if (result === "invalid") return new Response(null, { status: 400, headers: noStore })
    if (result === "not-found") return new Response(null, { status: 404, headers: noStore })
    if (result === "conflict") return new Response(null, { status: 409, headers: noStore })
    if (result === "precondition-failed") return new Response(null, { status: 412, headers: noStore })
    return Response.json(result.details, { headers: { ...noStore, ETag: result.etag } })
  } catch (error) {
    console.error("Next.js style version update failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}

export async function DELETE(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const { guidelineId, versionId } = await context.params
  if (!uuid.test(guidelineId) || !uuid.test(versionId)) return new Response(null, { status: 400, headers: noStore })
  const csrfCookie = request.cookies.get("brygge_csrf")?.value
  const csrfHeader = request.headers.get("x-csrf-token")
  if (!csrfCookie || csrfCookie !== csrfHeader) return new Response(null, { status: 403, headers: noStore })
  try {
    const access = await getStyleGuidelineAccess(actorId, true)
    if (access !== "ok") return new Response(null, { status: access === "unauthorized" ? 401 : 403, headers: noStore })
    const result = await deleteStyleVersion(guidelineId, versionId)
    return new Response(null, { status: result === "deleted" ? 204 : result === "conflict" ? 409 : 404, headers: noStore })
  } catch (error) {
    console.error("Next.js style version deletion failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
