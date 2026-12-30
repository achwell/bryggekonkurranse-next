import type { NextRequest } from "next/server"
import { z } from "zod"

import { zCompetitionWrite } from "@/api/generated/zod.gen"
import { getAuthenticatedUserId } from "@/server/backendSession"
import { createCompetition, listCompetitions } from "@/server/competitionDatabase"

export const dynamic = "force-dynamic"
const noStore = { "Cache-Control": "no-store" }
const compatibleUuid = z.string().regex(/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu)
const competitionWriteSchema = zCompetitionWrite.extend({
  organizationId: compatibleUuid.nullish(),
  copyFromCompetitionId: compatibleUuid.nullish(),
  judgingStages: zCompetitionWrite.shape.judgingStages.refine((stages) => stages === undefined || stages.length > 0),
})

export async function GET(request: NextRequest) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const organizationId = request.nextUrl.searchParams.get("organizationId")
  if (organizationId && !compatibleUuid.safeParse(organizationId).success) {
    return new Response(null, { status: 400, headers: noStore })
  }
  try {
    const result = await listCompetitions(actorId, organizationId ?? undefined)
    if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    if (result === "forbidden") return new Response(null, { status: 403, headers: noStore })
    return Response.json(result, { headers: noStore })
  } catch (error) {
    console.error("Next.js competition list lookup failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}

export async function POST(request: NextRequest) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const cookie = request.cookies.get("brygge_csrf")?.value
  const csrf = request.headers.get("x-csrf-token")
  if (!cookie || cookie !== csrf) return new Response(null, { status: 403, headers: noStore })
  let body: unknown
  try { body = await request.json() } catch { return new Response(null, { status: 400, headers: noStore }) }
  const parsed = competitionWriteSchema.safeParse(body)
  if (!parsed.success) return new Response(null, { status: 400, headers: noStore })
  try {
    const result = await createCompetition(actorId, parsed.data)
    if (typeof result === "string") {
      const status = result === "unauthorized" ? 401 : result === "forbidden" ? 403 : result === "not-found" ? 404 : 400
      return new Response(null, { status, headers: noStore })
    }
    return Response.json(result, { status: 201, headers: noStore })
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error ? error.code : undefined
    const status = code === "ER_DUP_ENTRY" || code === "ER_NO_REFERENCED_ROW_2" ? 409 : 503
    if (status === 503) console.error("Next.js competition creation failed", error)
    return new Response(null, { status, headers: noStore })
  }
}
