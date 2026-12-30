import type { NextRequest } from "next/server"
import { z } from "zod"

import { zCompetitionWrite } from "@/api/generated/zod.gen"
import { getAuthenticatedUserId } from "@/server/backendSession"
import { deleteCompetition, getCompetitionDetails, updateCompetition } from "@/server/competitionDatabase"

export const dynamic = "force-dynamic"
type Context = { params: Promise<{ id: string }> }
const noStore = { "Cache-Control": "no-store" }
const uuidPattern = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu
const compatibleUuid = z.string().regex(uuidPattern)
const competitionWriteSchema = zCompetitionWrite.extend({
  organizationId: compatibleUuid.nullish(),
  copyFromCompetitionId: compatibleUuid.nullish(),
  judgingStages: zCompetitionWrite.shape.judgingStages.refine((stages) => stages === undefined || stages.length > 0),
})

export async function GET(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const { id } = await context.params
  if (!uuidPattern.test(id)) return new Response(null, { status: 400, headers: noStore })
  try {
    const result = await getCompetitionDetails(actorId, id)
    if (typeof result === "string") {
      const status = result === "unauthorized" ? 401 : 404
      return new Response(null, { status, headers: noStore })
    }
    return Response.json(result, { headers: noStore })
  } catch (error) {
    console.error("Next.js competition details lookup failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}

export async function DELETE(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const cookie = request.cookies.get("brygge_csrf")?.value
  const csrf = request.headers.get("x-csrf-token")
  if (!cookie || cookie !== csrf) return new Response(null, { status: 403, headers: noStore })
  const { id } = await context.params
  if (!uuidPattern.test(id)) return new Response(null, { status: 400, headers: noStore })
  try {
    const result = await deleteCompetition(actorId, id)
    if (result === "deleted") return new Response(null, { status: 204, headers: noStore })
    if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    if (result === "forbidden") return new Response(null, { status: 403, headers: noStore })
    if (result === "not-found") return new Response(null, { status: 404, headers: noStore })
    return new Response(null, { status: 409, headers: noStore })
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error ? error.code : undefined
    const status = code === "ER_ROW_IS_REFERENCED_2" ? 409 : 503
    if (status === 503) console.error("Next.js competition deletion failed", error)
    return new Response(null, { status, headers: noStore })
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
  const parsed = competitionWriteSchema.safeParse(body)
  if (!parsed.success) return new Response(null, { status: 400, headers: noStore })
  try {
    const result = await updateCompetition(actorId, id, parsed.data)
    if (typeof result === "string") {
      if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
      if (result === "forbidden") return new Response(null, { status: 403, headers: noStore })
      if (result === "not-found") return new Response(null, { status: 404, headers: noStore })
      if (result === "invalid" || result === "invalid-status") return new Response(null, { status: result === "invalid-status" ? 409 : 400, headers: noStore })
      return new Response(null, { status: 409, headers: noStore })
    }
    return Response.json(result, { headers: noStore })
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error ? error.code : undefined
    const status = code === "ER_DUP_ENTRY" || code === "ER_NO_REFERENCED_ROW_2" ? 409 : 503
    if (status === 503) console.error("Next.js competition update failed", error)
    return new Response(null, { status, headers: noStore })
  }
}
