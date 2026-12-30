import type { NextRequest } from "next/server"

import { getAuthenticatedUserId } from "@/server/backendSession"
import { listCompetitionEntryStyles } from "@/server/beerEntryDatabase"

export const dynamic = "force-dynamic"
type Context = { params: Promise<{ id: string }> }
const noStore = { "Cache-Control": "no-store" }

export async function GET(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const { id } = await context.params
  if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu.test(id)) {
    return new Response(null, { status: 400, headers: noStore })
  }
  try {
    const result = await listCompetitionEntryStyles(actorId, id)
    if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    if (result === "forbidden") return new Response(null, { status: 403, headers: noStore })
    if (result === "not-found") return new Response(null, { status: 404, headers: noStore })
    return Response.json(result, { headers: noStore })
  } catch (error) {
    console.error("Next.js competition entry styles lookup failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
