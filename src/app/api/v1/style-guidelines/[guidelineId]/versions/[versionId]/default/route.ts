import type { NextRequest } from "next/server"

import { getAuthenticatedUserId } from "@/server/backendSession"
import { getStyleGuidelineAccess } from "@/server/styleGuidelineDatabase"
import { setDefaultStyleVersion } from "@/server/styleVersionDatabase"

export const dynamic = "force-dynamic"
type Context = { params: Promise<{ guidelineId: string; versionId: string }> }
const noStore = { "Cache-Control": "no-store" }
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu

export async function PUT(request: NextRequest, context: Context) {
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
    const result = await setDefaultStyleVersion(guidelineId, versionId)
    return new Response(null, { status: result === "updated" ? 204 : 404, headers: noStore })
  } catch (error) {
    console.error("Next.js default style version update failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
