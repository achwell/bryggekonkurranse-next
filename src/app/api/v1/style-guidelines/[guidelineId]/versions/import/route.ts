import type { NextRequest } from "next/server"

import { getAuthenticatedUserId } from "@/server/backendSession"
import { getStyleGuidelineAccess } from "@/server/styleGuidelineDatabase"
import { commitStyleImport, inspectStyleImportFile } from "@/server/styleImportWorkflow"
import type { StyleImportChoice } from "@/server/styleImportMerge"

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
    const resolutionText = form.get("resolutions")
    if (!(file instanceof File) || label != null && typeof label !== "string" || edition != null && typeof edition !== "string" || resolutionText != null && typeof resolutionText !== "string") return new Response(null, { status: 400, headers: noStore })
    const access = await getStyleGuidelineAccess(actorId, true)
    if (access !== "ok") return new Response(null, { status: access === "unauthorized" ? 401 : 403, headers: noStore })
    const inspected = await inspectStyleImportFile(guidelineId, file, typeof label === "string" ? label : undefined, typeof edition === "string" ? edition : undefined)
    if (inspected === "not-found") return new Response(null, { status: 404, headers: noStore })
    if (inspected === "too-large") return new Response(null, { status: 413, headers: noStore })
    if (inspected === "unsupported" || inspected === "invalid") return new Response(null, { status: 415, headers: noStore })
    let resolution: { revision: string; choices: Record<string, StyleImportChoice> } | undefined
    if (typeof resolutionText === "string") {
      try {
        const value = JSON.parse(resolutionText) as { revision?: unknown; choices?: unknown }
        if (typeof value.revision !== "string" || !value.choices || typeof value.choices !== "object" || Array.isArray(value.choices)) return new Response(null, { status: 422, headers: noStore })
        const choices = value.choices as Record<string, unknown>
        if (Object.values(choices).some((choice) => choice !== "LOCAL" && choice !== "IMPORT")) return new Response(null, { status: 422, headers: noStore })
        resolution = { revision: value.revision, choices: choices as Record<string, StyleImportChoice> }
      } catch { return new Response(null, { status: 422, headers: noStore }) }
    }
    const result = await commitStyleImport(guidelineId, inspected, resolution)
    if (result === "not-found") return new Response(null, { status: 404, headers: noStore })
    if (result === "invalid") return new Response(null, { status: 400, headers: noStore })
    if (result === "review-required") return new Response(null, { status: 422, headers: noStore })
    if (result === "conflict") return new Response(null, { status: 409, headers: noStore })
    if (typeof result === "object") return Response.json(result.details, { status: 201, headers: { ...noStore, ETag: result.etag } })
    return new Response(null, { status: 503, headers: noStore })
  } catch (error) {
    console.error("Next.js style version import failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
