import type { NextRequest } from "next/server"

import { getAuthenticatedUserId } from "@/server/backendSession"
import { isSessionAccountAuthorized } from "@/server/authDatabase"
import { isMasterUser, setOrganizationLocked } from "@/server/organizationAdminDatabase"

export const dynamic = "force-dynamic"

type Context = { params: Promise<{ id: string }> }
const noStore = { "Cache-Control": "no-store" }
const uuidPattern = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu

export async function PUT(request: NextRequest, context: Context) {
  const userId = await getAuthenticatedUserId(request)
  if (!userId) return new Response(null, { status: 401, headers: noStore })
  if (!(await isSessionAccountAuthorized(userId))) return new Response(null, { status: 401, headers: noStore })
  if (!(await isMasterUser(userId))) return new Response(null, { status: 403, headers: noStore })
  const cookie = request.cookies.get("brygge_csrf")?.value
  const csrf = request.headers.get("x-csrf-token")
  if (!cookie || cookie !== csrf) return new Response(null, { status: 403, headers: noStore })
  const { id } = await context.params
  if (!uuidPattern.test(id)) return new Response(null, { status: 400, headers: noStore })
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return new Response(null, { status: 400, headers: noStore })
  }
  if (!body || typeof body !== "object" || !("locked" in body) || typeof body.locked !== "boolean") {
    return new Response(null, { status: 400, headers: noStore })
  }
  try {
    const organization = await setOrganizationLocked(id, body.locked)
    return organization ? Response.json(organization, { headers: noStore }) : new Response(null, { status: 404, headers: noStore })
  } catch (error) {
    console.error("Next.js organization lock update failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
