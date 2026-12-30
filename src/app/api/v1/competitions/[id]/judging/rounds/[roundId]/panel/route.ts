import type { NextRequest } from "next/server"

import { zJudgingPanelAssignment } from "@/api/generated/zod.gen"
import { getAuthenticatedUserId } from "@/server/backendSession"
import { assignCompetitionJudgingPanel } from "@/server/competitionDatabase"

export const dynamic = "force-dynamic"
type Context = { params: Promise<{ id: string; roundId: string }> }
const noStore = { "Cache-Control": "no-store" }
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu

export async function PUT(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const csrf = request.cookies.get("brygge_csrf")?.value
  if (!csrf || csrf !== request.headers.get("x-csrf-token")) return new Response(null, { status: 403, headers: noStore })
  const { id, roundId } = await context.params
  if (!uuid.test(id) || !uuid.test(roundId)) return new Response(null, { status: 400, headers: noStore })
  let body: unknown
  try { body = await request.json() } catch { return new Response(null, { status: 400, headers: noStore }) }
  const parsed = zJudgingPanelAssignment.safeParse(body)
  if (!parsed.success || !uuid.test(parsed.data.panelId)) return new Response(null, { status: 400, headers: noStore })
  try {
    const result = await assignCompetitionJudgingPanel(actorId, id, roundId, parsed.data.panelId)
    if (result === "updated") return new Response(null, { status: 204, headers: noStore })
    if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    if (result === "forbidden") return new Response(null, { status: 403, headers: noStore })
    if (result === "not-found") return new Response(null, { status: 404, headers: noStore })
    return new Response(null, { status: result === "invalid" ? 422 : 409, headers: noStore })
  } catch (error) {
    console.error("Next.js judging panel assignment failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
