import type { NextRequest } from "next/server"

import { getAuthenticatedUserId } from "@/server/backendSession"
import { removeCompetitionJudgeAssignment } from "@/server/competitionDatabase"

export const dynamic = "force-dynamic"
type Context = { params: Promise<{ id: string; assignmentId: string }> }
const noStore = { "Cache-Control": "no-store" }
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu

export async function DELETE(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const csrf = request.cookies.get("brygge_csrf")?.value
  if (!csrf || csrf !== request.headers.get("x-csrf-token")) return new Response(null, { status: 403, headers: noStore })
  const { id: competitionId, assignmentId } = await context.params
  if (!uuid.test(competitionId) || !uuid.test(assignmentId)) return new Response(null, { status: 400, headers: noStore })
  try {
    const result = await removeCompetitionJudgeAssignment(actorId, competitionId, assignmentId)
    if (result === "deleted") return new Response(null, { status: 204, headers: noStore })
    if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    if (result === "forbidden") return new Response(null, { status: 403, headers: noStore })
    if (result === "not-found") return new Response(null, { status: 404, headers: noStore })
    return new Response(null, { status: 409, headers: noStore })
  } catch (error) {
    console.error("Next.js judge assignment removal failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
