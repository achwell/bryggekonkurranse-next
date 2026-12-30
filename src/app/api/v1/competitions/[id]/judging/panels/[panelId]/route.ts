import type { NextRequest } from "next/server"

import { zJudgingPanelWrite } from "@/api/generated/zod.gen"
import { getAuthenticatedUserId } from "@/server/backendSession"
import { deleteCompetitionJudgingPanel, updateCompetitionJudgingPanel } from "@/server/competitionDatabase"

export const dynamic = "force-dynamic"
type Context = { params: Promise<{ id: string; panelId: string }> }
const noStore = { "Cache-Control": "no-store" }
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu

export async function PUT(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const csrf = request.cookies.get("brygge_csrf")?.value
  if (!csrf || csrf !== request.headers.get("x-csrf-token")) return new Response(null, { status: 403, headers: noStore })
  const { id, panelId } = await context.params
  if (!uuid.test(id) || !uuid.test(panelId)) return new Response(null, { status: 400, headers: noStore })
  let body: unknown
  try { body = await request.json() } catch { return new Response(null, { status: 400, headers: noStore }) }
  const parsed = zJudgingPanelWrite.safeParse(body)
  if (!parsed.success || parsed.data.judgeIds.some((judgeId) => !uuid.test(judgeId)) || (parsed.data.siteId != null && !uuid.test(parsed.data.siteId))) {
    return new Response(null, { status: 400, headers: noStore })
  }
  try {
    const result = await updateCompetitionJudgingPanel(actorId, id, panelId, parsed.data)
    if (typeof result !== "string") return Response.json(result, { headers: noStore })
    if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    if (result === "forbidden") return new Response(null, { status: 403, headers: noStore })
    if (result === "not-found") return new Response(null, { status: 404, headers: noStore })
    return new Response(null, { status: result === "invalid" ? 422 : 409, headers: noStore })
  } catch (error) {
    console.error("Next.js judging panel update failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}

export async function DELETE(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const csrf = request.cookies.get("brygge_csrf")?.value
  if (!csrf || csrf !== request.headers.get("x-csrf-token")) return new Response(null, { status: 403, headers: noStore })
  const { id, panelId } = await context.params
  if (!uuid.test(id) || !uuid.test(panelId)) return new Response(null, { status: 400, headers: noStore })
  try {
    const result = await deleteCompetitionJudgingPanel(actorId, id, panelId)
    if (result === "deleted") return new Response(null, { status: 204, headers: noStore })
    if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    if (result === "forbidden") return new Response(null, { status: 403, headers: noStore })
    if (result === "not-found") return new Response(null, { status: 404, headers: noStore })
    return new Response(null, { status: 409, headers: noStore })
  } catch (error) {
    console.error("Next.js judging panel deletion failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
