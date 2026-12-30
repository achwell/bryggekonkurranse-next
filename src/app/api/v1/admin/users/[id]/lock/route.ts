import type { NextRequest } from "next/server"

import { zLockedWrite } from "@/api/generated/zod.gen"
import { getAuthenticatedUserId } from "@/server/backendSession"
import { isSessionAccountAuthorized } from "@/server/authDatabase"
import { isMasterUser } from "@/server/organizationAdminDatabase"
import { setAdminUserLocked } from "@/server/userAdminDatabase"

export const dynamic = "force-dynamic"
type Context = { params: Promise<{ id: string }> }
const noStore = { "Cache-Control": "no-store" }
const uuidPattern = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu

export async function PUT(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  if (!(await isSessionAccountAuthorized(actorId))) return new Response(null, { status: 401, headers: noStore })
  if (!(await isMasterUser(actorId))) return new Response(null, { status: 403, headers: noStore })
  const cookie = request.cookies.get("brygge_csrf")?.value
  const csrf = request.headers.get("x-csrf-token")
  if (!cookie || cookie !== csrf) return new Response(null, { status: 403, headers: noStore })
  const { id } = await context.params
  if (!uuidPattern.test(id)) return new Response(null, { status: 400, headers: noStore })
  let body: unknown
  try { body = await request.json() } catch { return new Response(null, { status: 400, headers: noStore }) }
  const parsed = zLockedWrite.safeParse(body)
  if (!parsed.success) return new Response(null, { status: 400, headers: noStore })
  try {
    const outcome = await setAdminUserLocked(id, parsed.data.locked, actorId)
    if (outcome === "self") return new Response(null, { status: 409, headers: noStore })
    if (outcome === "not-found") return new Response(null, { status: 404, headers: noStore })
    return new Response(null, { status: 204, headers: noStore })
  } catch (error) {
    console.error("Next.js admin user lock update failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
