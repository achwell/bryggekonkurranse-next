import type { NextRequest } from "next/server"

import { zCompetitionOrganizersWrite } from "@/api/generated/zod.gen"
import { getAuthenticatedUserId } from "@/server/backendSession"
import { getCompetitionOrganizers, replaceCompetitionOrganizers } from "@/server/competitionOrganizerDatabase"

export const dynamic = "force-dynamic"
type Context = { params: Promise<{ id: string }> }
const noStore = { "Cache-Control": "no-store" }
const uuidPattern = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu

export async function GET(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const { id } = await context.params
  if (!uuidPattern.test(id)) return new Response(null, { status: 400, headers: noStore })
  try {
    const result = await getCompetitionOrganizers(id, actorId)
    if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    if (result === "not-found") return new Response(null, { status: 404, headers: noStore })
    if (result === "forbidden") return new Response(null, { status: 403, headers: noStore })
    return Response.json(result, { headers: noStore })
  } catch (error) {
    console.error("Next.js competition organizer lookup failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}

export async function PUT(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const cookie = request.cookies.get("brygge_csrf")?.value
  const csrf = request.headers.get("x-csrf-token")
  if (!cookie || cookie !== csrf) return new Response(null, { status: 403, headers: noStore })
  const { id } = await context.params
  if (!uuidPattern.test(id)) return new Response(null, { status: 400, headers: noStore })
  let body: unknown
  try { body = await request.json() } catch { return new Response(null, { status: 400, headers: noStore }) }
  const parsed = zCompetitionOrganizersWrite.safeParse(body)
  if (!parsed.success) return new Response(null, { status: 400, headers: noStore })
  try {
    const result = await replaceCompetitionOrganizers(id, actorId, parsed.data.organizerIds)
    if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    if (result === "not-found") return new Response(null, { status: 404, headers: noStore })
    if (result === "forbidden") return new Response(null, { status: 403, headers: noStore })
    if (result === "read-only") return new Response(null, { status: 409, headers: noStore })
    if (result === "invalid") return new Response(null, { status: 400, headers: noStore })
    return new Response(null, { status: 204, headers: noStore })
  } catch (error) {
    console.error("Next.js competition organizer update failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
