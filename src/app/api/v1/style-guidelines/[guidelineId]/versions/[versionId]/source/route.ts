import type { NextRequest } from "next/server"

import { getAuthenticatedUserId } from "@/server/backendSession"
import { getStyleGuidelineAccess } from "@/server/styleGuidelineDatabase"
import { attachOriginalStyleSource, getStyleVersionData } from "@/server/styleVersionDatabase"
import { inspectStyleImportFile } from "@/server/styleImportWorkflow"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"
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
    const form = await request.formData()
    const file = form.get("file")
    const edition = form.get("edition")
    if (!(file instanceof File) || typeof edition === "string" && edition.trim() && !/^\d{4}$/u.test(edition.trim())) return new Response(null, { status: 400, headers: noStore })
    const access = await getStyleGuidelineAccess(actorId, true)
    if (access !== "ok") return new Response(null, { status: access === "unauthorized" ? 401 : 403, headers: noStore })
    const version = await getStyleVersionData(guidelineId, versionId)
    if (!version) return new Response(null, { status: 404, headers: noStore })
    const defaultBjcpEdition = /^\d{4}$/u.test(version.label) ? version.label : undefined
    const inspected = await inspectStyleImportFile(guidelineId, file, undefined, typeof edition === "string" ? edition : undefined, defaultBjcpEdition)
    if (inspected === "not-found") return new Response(null, { status: 404, headers: noStore })
    if (inspected === "too-large") return new Response(null, { status: 413, headers: noStore })
    if (inspected === "unsupported") return new Response(null, { status: 415, headers: noStore })
    if (inspected === "invalid") return new Response(null, { status: 415, headers: noStore })
    const result = await attachOriginalStyleSource(guidelineId, versionId, inspected.version, inspected.positionalCodes)
    return new Response(null, { status: result === "uploaded" ? 204 : result === "conflict" ? 409 : result === "unmatched" ? 422 : result === "invalid" ? 400 : 404, headers: noStore })
  } catch (error) {
    console.error("Next.js style source upload failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
