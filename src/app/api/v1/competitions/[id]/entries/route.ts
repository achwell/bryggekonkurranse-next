import type { NextRequest } from "next/server"
import { z } from "zod"

import { zBeerEntryWrite } from "@/api/generated/zod.gen"
import { getAuthenticatedUserId } from "@/server/backendSession"
import { createCompetitionBeerEntry, listMyCompetitionEntriesPage } from "@/server/beerEntryDatabase"

export const dynamic = "force-dynamic"
type Context = { params: Promise<{ id: string }> }
const noStore = { "Cache-Control": "no-store" }
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu
const entryWriteSchema = zBeerEntryWrite.extend({
  styleId: zBeerEntryWrite.shape.styleId.refine((value) => uuid.test(value)),
  fieldValues: z.record(z.uuid(), z.string().nullable()).refine((values) => Object.keys(values).length <= 30).optional(),
})

export async function GET(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const { id } = await context.params
  if (!uuid.test(id)) return new Response(null, { status: 400, headers: noStore })
  try {
    const result = await listMyCompetitionEntriesPage(actorId, id, {
      page: 0,
      size: 1000,
      search: "",
      sort: "name",
      direction: "asc",
    })
    if (typeof result === "string") {
      if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
      if (result === "forbidden") return new Response(null, { status: 403, headers: noStore })
      return new Response(null, { status: 404, headers: noStore })
    }
    return Response.json(result.items, { headers: noStore })
  } catch (error) {
    console.error("Next.js competition beer entry list failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}

export async function POST(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const cookie = request.cookies.get("brygge_csrf")?.value
  const csrf = request.headers.get("x-csrf-token")
  if (!cookie || cookie !== csrf) return new Response(null, { status: 403, headers: noStore })
  const { id } = await context.params
  if (!uuid.test(id)) return new Response(null, { status: 400, headers: noStore })
  let body: unknown
  try { body = await request.json() } catch { return new Response(null, { status: 400, headers: noStore }) }
  const parsed = entryWriteSchema.safeParse(body)
  if (!parsed.success) return new Response(null, { status: 400, headers: noStore })
  try {
    const result = await createCompetitionBeerEntry(actorId, id, parsed.data)
    if (typeof result === "string") {
      if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
      if (result === "forbidden") return new Response(null, { status: 403, headers: noStore })
      if (result === "not-found") return new Response(null, { status: 404, headers: noStore })
      if (result === "invalid-style") return new Response(null, { status: 422, headers: noStore })
      if (result === "invalid") return new Response(null, { status: 400, headers: noStore })
      return new Response(null, { status: 409, headers: noStore })
    }
    return Response.json(result, { status: 201, headers: noStore })
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error ? error.code : undefined
    const status = code === "ER_DUP_ENTRY" || code === "ER_NO_REFERENCED_ROW_2" ? 409 : 503
    if (status === 503) console.error("Next.js beer entry creation failed", error)
    return new Response(null, { status, headers: noStore })
  }
}
