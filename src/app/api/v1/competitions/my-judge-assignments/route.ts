import type { NextRequest } from "next/server"

import { getAuthenticatedUserId } from "@/server/backendSession"
import { listMyJudgeAssignmentCompetitionIds } from "@/server/competitionDatabase"

export const dynamic = "force-dynamic"
const noStore = { "Cache-Control": "no-store" }

export async function GET(request: NextRequest) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  try {
    const result = await listMyJudgeAssignmentCompetitionIds(actorId)
    if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    return Response.json(result, { headers: noStore })
  } catch (error) {
    console.error("Next.js judge assignment competition lookup failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
