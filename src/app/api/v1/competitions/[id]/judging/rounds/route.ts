import type { NextRequest } from "next/server"

import { zJudgingRoundWrite } from "@/api/generated/zod.gen"
import { getAuthenticatedUserId } from "@/server/backendSession"
import { createCompetitionJudgingRound } from "@/server/competitionDatabase"

export const dynamic = "force-dynamic"
type Context = { params: Promise<{ id: string }> }
const noStore = { "Cache-Control": "no-store" }
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu

export async function POST(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const csrf = request.cookies.get("brygge_csrf")?.value
  if (!csrf || csrf !== request.headers.get("x-csrf-token")) return new Response(null, { status: 403, headers: noStore })
  const { id } = await context.params
  if (!uuid.test(id)) return new Response(null, { status: 400, headers: noStore })
  let body: unknown
  try { body = await request.json() } catch { return new Response(null, { status: 400, headers: noStore }) }
  const parsed = zJudgingRoundWrite.safeParse(body)
  if (!parsed.success || !uuid.test(parsed.data.siteId) || parsed.data.entryIds.some((entryId) => !uuid.test(entryId))) {
    return new Response(null, { status: 400, headers: noStore })
  }
  try {
    const result = await createCompetitionJudgingRound(actorId, id, parsed.data)
    if (typeof result !== "string") return Response.json(result, { status: 201, headers: noStore })
    if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    if (result === "forbidden") return new Response(null, { status: 403, headers: noStore })
    if (result === "not-found") return new Response(null, { status: 404, headers: noStore })
    if (result === "invalid" || result === "invalid-selection") return new Response(null, { status: 422, headers: noStore })
    return new Response(null, { status: 409, headers: noStore })
  } catch (error) {
    console.error("Next.js judging round creation failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
