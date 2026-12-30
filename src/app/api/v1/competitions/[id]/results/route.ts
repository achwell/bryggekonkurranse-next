import type { NextRequest } from "next/server"

import { getAuthenticatedUserId } from "@/server/backendSession"
import { getPublishedCompetitionResults } from "@/server/competitionDatabase"

export const dynamic = "force-dynamic"
type Context = { params: Promise<{ id: string }> }
const noStore = { "Cache-Control": "no-store" }
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu

export async function GET(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const { id } = await context.params
  if (!uuid.test(id)) return new Response(null, { status: 400, headers: noStore })
  const includeResults = request.nextUrl.searchParams.get("includeResults") !== "false"
  const language = request.headers.get("accept-language")?.toLowerCase().startsWith("en") ? "en" : "nb"
  try {
    const result = await getPublishedCompetitionResults(actorId, id, includeResults, language)
    if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    if (result === "not-found") return new Response(null, { status: 404, headers: noStore })
    return Response.json(result, { headers: noStore })
  } catch (error) {
    console.error("Next.js published competition results failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
