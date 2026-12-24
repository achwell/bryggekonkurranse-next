import type { NextRequest } from "next/server"

import { getAuthenticatedUserId } from "@/server/backendSession"
import { listMyCompetitionEntriesPage } from "@/server/beerEntryDatabase"

export const dynamic = "force-dynamic"
type Context = { params: Promise<{ id: string }> }
const noStore = { "Cache-Control": "no-store" }
const integer = (value: string | null, fallback: number) => {
  const parsed = Number.parseInt(value ?? "", 10)
  return Number.isFinite(parsed) ? parsed : fallback
}

export async function GET(request: NextRequest, context: Context) {
  const actorId = getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const { id } = await context.params
  if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu.test(id)) {
    return new Response(null, { status: 400, headers: noStore })
  }
  const query = request.nextUrl.searchParams
  try {
    const result = await listMyCompetitionEntriesPage(actorId, id, {
      page: Math.max(0, integer(query.get("page"), 0)),
      size: Math.min(100, Math.max(1, integer(query.get("size"), 25))),
      search: query.get("search") ?? "",
      sort: query.get("sort") ?? "name",
      direction: query.get("direction") ?? "asc",
    })
    if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    if (result === "forbidden") return new Response(null, { status: 403, headers: noStore })
    if (result === "not-found") return new Response(null, { status: 404, headers: noStore })
    return Response.json(result, { headers: noStore })
  } catch (error) {
    console.error("Next.js competition entry page lookup failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
