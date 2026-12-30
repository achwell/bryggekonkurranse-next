import type { NextRequest } from "next/server"

import { getAuthenticatedUserId } from "@/server/backendSession"
import { listCompetitionJudgeAssignmentsPage } from "@/server/competitionDatabase"

export const dynamic = "force-dynamic"
type Context = { params: Promise<{ id: string }> }
const noStore = { "Cache-Control": "no-store" }
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu

export async function GET(request: NextRequest, context: Context) {
  const judgeId = await getAuthenticatedUserId(request)
  if (!judgeId) return new Response(null, { status: 401, headers: noStore })
  const { id } = await context.params
  if (!uuid.test(id)) return new Response(null, { status: 400, headers: noStore })
  const params = request.nextUrl.searchParams
  const page = Number(params.get("page") ?? 0)
  const size = Number(params.get("size") ?? 25)
  if (!Number.isInteger(page) || !Number.isInteger(size)) return new Response(null, { status: 400, headers: noStore })
  try {
    const result = await listCompetitionJudgeAssignmentsPage(judgeId, id, {
      page, size, search: params.get("search") ?? "", direction: params.get("direction") ?? "asc",
    })
    if (typeof result !== "string") return Response.json(result, { headers: noStore })
    if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    if (result === "forbidden") return new Response(null, { status: 403, headers: noStore })
    return new Response(null, { status: 404, headers: noStore })
  } catch (error) {
    console.error("Next.js judge assignment page query failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
