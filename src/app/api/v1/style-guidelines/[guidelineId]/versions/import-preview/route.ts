import type { NextRequest } from "next/server"

import { getAuthenticatedUserId } from "@/server/backendSession"
import { getStyleGuidelineAccess } from "@/server/styleGuidelineDatabase"
import { inspectStyleImportFile, previewStyleImport } from "@/server/styleImportWorkflow"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"
type Context = { params: Promise<{ guidelineId: string }> }
const noStore = { "Cache-Control": "no-store" }
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu

export async function POST(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const { guidelineId } = await context.params
  if (!uuid.test(guidelineId)) return new Response(null, { status: 400, headers: noStore })
  const csrfCookie = request.cookies.get("brygge_csrf")?.value
  const csrfHeader = request.headers.get("x-csrf-token")
  if (!csrfCookie || csrfCookie !== csrfHeader) return new Response(null, { status: 403, headers: noStore })
  try {
    const form = await request.formData()
    const file = form.get("file")
    const label = form.get("label")
    const edition = form.get("edition")
    if (!(file instanceof File) || label != null && typeof label !== "string" || edition != null && typeof edition !== "string") return new Response(null, { status: 400, headers: noStore })
    if (typeof edition === "string" && edition.trim() && !/^\d{4}$/u.test(edition.trim())) return new Response(null, { status: 415, headers: noStore })
    const access = await getStyleGuidelineAccess(actorId, true)
    if (access !== "ok") return new Response(null, { status: access === "unauthorized" ? 401 : 403, headers: noStore })
    const inspected = await inspectStyleImportFile(guidelineId, file, typeof label === "string" ? label : undefined, typeof edition === "string" ? edition : undefined)
    if (inspected === "not-found") return new Response(null, { status: 404, headers: noStore })
    if (inspected === "too-large") return new Response(null, { status: 413, headers: noStore })
    if (inspected === "unsupported") return new Response(null, { status: 415, headers: noStore })
    if (inspected === "invalid") return new Response(null, { status: 415, headers: noStore })
    const preview = await previewStyleImport(guidelineId, inspected)
    return preview === "not-found" ? new Response(null, { status: 404, headers: noStore }) : Response.json(preview, { headers: noStore })
  } catch (error) {
    console.error("Next.js style import preview failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
