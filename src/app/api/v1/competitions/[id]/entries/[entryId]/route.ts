import type { NextRequest } from "next/server"
import { z } from "zod"

import { getAuthenticatedUserId } from "@/server/backendSession"
import { deleteCompetitionBeerEntry } from "@/server/beerEntryDatabase"
import { updateCompetitionBeerEntry } from "@/server/beerEntryDatabase"
import { zBeerEntryWrite } from "@/api/generated/zod.gen"

export const dynamic = "force-dynamic"
type Context = { params: Promise<{ id: string; entryId: string }> }
const noStore = { "Cache-Control": "no-store" }
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu
const entryWriteSchema = zBeerEntryWrite.extend({
  styleId: zBeerEntryWrite.shape.styleId.refine((value) => uuid.test(value)),
  fieldValues: z.record(z.uuid(), z.string().nullable()).refine((values) => Object.keys(values).length <= 30).optional(),
})

export async function PUT(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const cookie = request.cookies.get("brygge_csrf")?.value
  if (!cookie || cookie !== request.headers.get("x-csrf-token")) return new Response(null, { status: 403, headers: noStore })
  const { id, entryId } = await context.params
  if (!uuid.test(id) || !uuid.test(entryId)) return new Response(null, { status: 400, headers: noStore })
  let body: unknown
  try { body = await request.json() } catch { return new Response(null, { status: 400, headers: noStore }) }
  const parsed = entryWriteSchema.safeParse(body)
  if (!parsed.success) return new Response(null, { status: 400, headers: noStore })
  try {
    const result = await updateCompetitionBeerEntry(actorId, id, entryId, parsed.data)
    if (typeof result !== "string") return Response.json(result, { headers: noStore })
    if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    if (result === "forbidden") return new Response(null, { status: 403, headers: noStore })
    if (result === "not-found") return new Response(null, { status: 404, headers: noStore })
    if (result === "invalid-style") return new Response(null, { status: 422, headers: noStore })
    return new Response(null, { status: result === "invalid" ? 400 : result === "style-locked" || result === "judge-conflict" ? 409 : 409, headers: noStore })
  } catch (error) {
    console.error("Next.js beer entry update failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}

export async function DELETE(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const cookie = request.cookies.get("brygge_csrf")?.value
  const csrf = request.headers.get("x-csrf-token")
  if (!cookie || cookie !== csrf) return new Response(null, { status: 403, headers: noStore })
  const { id, entryId } = await context.params
  if (!uuid.test(id) || !uuid.test(entryId)) return new Response(null, { status: 400, headers: noStore })
  try {
    const result = await deleteCompetitionBeerEntry(actorId, id, entryId)
    if (result === "deleted") return new Response(null, { status: 204, headers: noStore })
    if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    if (result === "forbidden") return new Response(null, { status: 403, headers: noStore })
    if (result === "not-found") return new Response(null, { status: 404, headers: noStore })
    return new Response(null, { status: 409, headers: noStore })
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error ? error.code : undefined
    const status = code === "ER_ROW_IS_REFERENCED_2" ? 409 : 503
    if (status === 503) console.error("Next.js beer entry deletion failed", error)
    return new Response(null, { status, headers: noStore })
  }
}
