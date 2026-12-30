import type { NextRequest } from "next/server"

import { getAuthenticatedUserId } from "@/server/backendSession"
import { getCompetitionEntryFieldOptions } from "@/server/beerEntryDatabase"

export const dynamic = "force-dynamic"
type Context = { params: Promise<{ id: string; styleId: string }> }
const noStore = { "Cache-Control": "no-store" }
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu

export async function GET(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const { id, styleId } = await context.params
  const entryId = request.nextUrl.searchParams.get("entryId")
  if (!uuid.test(id) || !uuid.test(styleId) || (entryId && !uuid.test(entryId))) {
    return new Response(null, { status: 400, headers: noStore })
  }
  try {
    const result = await getCompetitionEntryFieldOptions(actorId, id, styleId, entryId ?? undefined)
    if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    if (result === "forbidden") return new Response(null, { status: 403, headers: noStore })
    if (result === "not-found") return new Response(null, { status: 404, headers: noStore })
    if (result === "invalid-style") return new Response(null, { status: 422, headers: noStore })
    return Response.json(result, { headers: noStore })
  } catch (error) {
    console.error("Next.js competition entry field lookup failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
