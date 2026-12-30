import { getAuthenticatedUserId } from "@/server/backendSession"
import { listCompetitionJudgeAssignments } from "@/server/competitionDatabase"
import type { NextRequest } from "next/server"

export const dynamic = "force-dynamic"

type RouteContext = {
  params: Promise<{ id: string }>
}

const noStore = { "Cache-Control": "no-store" }
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu

export const GET = async (request: NextRequest, context: RouteContext) => {
  const judgeId = await getAuthenticatedUserId(request)
  if (!judgeId) return new Response(null, { status: 401, headers: noStore })

  const { id } = await context.params
  if (!uuid.test(id)) return new Response(null, { status: 400, headers: noStore })

  try {
    const result = await listCompetitionJudgeAssignments(judgeId, id)
    if (Array.isArray(result)) return Response.json(result, { headers: noStore })
    if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    if (result === "forbidden") return new Response(null, { status: 403, headers: noStore })
    return new Response(null, { status: 404, headers: noStore })
  } catch (error) {
    console.error("Next.js judge assignments query failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
