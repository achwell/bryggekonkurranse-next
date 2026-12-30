import type { NextRequest } from "next/server"

import { zDisqualificationWrite } from "@/api/generated/zod.gen"
import { getAuthenticatedUserId } from "@/server/backendSession"
import { disqualifyAssignedCompetitionEntry } from "@/server/competitionDatabase"

export const dynamic = "force-dynamic"
type Context = { params: Promise<{ id: string; assignmentId: string }> }
const noStore = { "Cache-Control": "no-store" }
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu

export async function PUT(request: NextRequest, context: Context) {
  const judgeId = await getAuthenticatedUserId(request)
  if (!judgeId) return new Response(null, { status: 401, headers: noStore })
  const csrf = request.cookies.get("brygge_csrf")?.value
  if (!csrf || csrf !== request.headers.get("x-csrf-token")) return new Response(null, { status: 403, headers: noStore })
  const { id, assignmentId } = await context.params
  if (!uuid.test(id) || !uuid.test(assignmentId)) return new Response(null, { status: 400, headers: noStore })
  let body: unknown
  try { body = await request.json() } catch { return new Response(null, { status: 400, headers: noStore }) }
  const parsed = zDisqualificationWrite.safeParse(body)
  if (!parsed.success) return new Response(null, { status: 400, headers: noStore })
  try {
    const result = await disqualifyAssignedCompetitionEntry(judgeId, id, assignmentId, parsed.data.comment)
    if (result === "updated") return new Response(null, { status: 204, headers: noStore })
    if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    if (result === "forbidden") return new Response(null, { status: 403, headers: noStore })
    if (result === "not-found") return new Response(null, { status: 404, headers: noStore })
    return new Response(null, { status: result === "invalid" ? 400 : 409, headers: noStore })
  } catch (error) {
    console.error("Next.js assigned entry disqualification failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
