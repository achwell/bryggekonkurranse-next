import type { NextRequest } from "next/server"

import { getAuthenticatedUserId } from "@/server/backendSession"
import { getPublishedRoundResultsPage } from "@/server/competitionDatabase"

export const dynamic = "force-dynamic"
type Context = { params: Promise<{ id: string; roundId: string }> }
const noStore = { "Cache-Control": "no-store" }
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu

export async function GET(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const { id, roundId } = await context.params
  if (!uuid.test(id) || !uuid.test(roundId)) return new Response(null, { status: 400, headers: noStore })
  const query = request.nextUrl.searchParams
  try {
    const result = await getPublishedRoundResultsPage(actorId, id, roundId, {
      page: Number(query.get("page") ?? 0),
      size: Number(query.get("size") ?? 25),
      search: query.get("search") ?? "",
      sort: query.get("sort") ?? "rank",
      direction: query.get("direction") ?? "asc",
    })
    if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    if (result === "not-found") return new Response(null, { status: 404, headers: noStore })
    return Response.json(result, { headers: noStore })
  } catch (error) {
    console.error("Next.js published round results page failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
