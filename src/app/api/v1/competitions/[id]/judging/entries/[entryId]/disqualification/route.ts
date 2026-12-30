import type { NextRequest } from "next/server"

import { zDisqualificationWrite } from "@/api/generated/zod.gen"
import { getAuthenticatedUserId } from "@/server/backendSession"
import { setCompetitionEntryDisqualified } from "@/server/competitionDatabase"

export const dynamic = "force-dynamic"
type Context = { params: Promise<{ id: string; entryId: string }> }
const noStore = { "Cache-Control": "no-store" }
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu

const respond = (result: Awaited<ReturnType<typeof setCompetitionEntryDisqualified>>) => {
  if (result === "updated") return new Response(null, { status: 204, headers: noStore })
  if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
  if (result === "forbidden") return new Response(null, { status: 403, headers: noStore })
  if (result === "not-found") return new Response(null, { status: 404, headers: noStore })
  return new Response(null, { status: result === "invalid" ? 422 : 409, headers: noStore })
}

export async function PUT(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const csrf = request.cookies.get("brygge_csrf")?.value
  if (!csrf || csrf !== request.headers.get("x-csrf-token")) return new Response(null, { status: 403, headers: noStore })
  const { id, entryId } = await context.params
  if (!uuid.test(id) || !uuid.test(entryId)) return new Response(null, { status: 400, headers: noStore })
  let body: unknown
  try { body = await request.json() } catch { return new Response(null, { status: 400, headers: noStore }) }
  const parsed = zDisqualificationWrite.safeParse(body)
  if (!parsed.success) return new Response(null, { status: 400, headers: noStore })
  try { return respond(await setCompetitionEntryDisqualified(actorId, id, entryId, parsed.data.comment)) }
  catch (error) {
    console.error("Next.js competition entry disqualification failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}

export async function DELETE(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const csrf = request.cookies.get("brygge_csrf")?.value
  if (!csrf || csrf !== request.headers.get("x-csrf-token")) return new Response(null, { status: 403, headers: noStore })
  const { id, entryId } = await context.params
  if (!uuid.test(id) || !uuid.test(entryId)) return new Response(null, { status: 400, headers: noStore })
  try { return respond(await setCompetitionEntryDisqualified(actorId, id, entryId, null)) }
  catch (error) {
    console.error("Next.js competition entry reinstatement failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
