import type { NextRequest } from "next/server"

import { zAdminUserUpdate } from "@/api/generated/zod.gen"
import { getAuthenticatedUserId } from "@/server/backendSession"
import { isSessionAccountAuthorized } from "@/server/authDatabase"
import { canManageAdminUser, isUserAdministrator, updateAdminUser } from "@/server/userAdminDatabase"

export const dynamic = "force-dynamic"
type Context = { params: Promise<{ id: string }> }
const noStore = { "Cache-Control": "no-store" }
const uuidPattern = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu

export async function PUT(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  try {
    if (!(await isSessionAccountAuthorized(actorId))) return new Response(null, { status: 401, headers: noStore })
    if (!(await isUserAdministrator(actorId))) return new Response(null, { status: 403, headers: noStore })
    const cookie = request.cookies.get("brygge_csrf")?.value
    const csrf = request.headers.get("x-csrf-token")
    if (!cookie || cookie !== csrf) return new Response(null, { status: 403, headers: noStore })
    const { id } = await context.params
    if (!uuidPattern.test(id)) return new Response(null, { status: 400, headers: noStore })
    if (!(await canManageAdminUser(actorId, id))) return new Response(null, { status: 403, headers: noStore })
    let body: unknown
    try { body = await request.json() } catch { return new Response(null, { status: 400, headers: noStore }) }
    const parsed = zAdminUserUpdate.safeParse(body)
    if (!parsed.success) return new Response(null, { status: 400, headers: noStore })
    const profile = parsed.data.profile
    if ([profile.first_name, profile.last_name, profile.address, profile.zip, profile.city, profile.phone, profile.email].some((value) => !value?.trim())) {
      return new Response(null, { status: 400, headers: noStore })
    }
    const outcome = await updateAdminUser(id, actorId, {
      first_name: profile.first_name!, middle_name: profile.middle_name ?? null, last_name: profile.last_name!,
      address: profile.address!, zip: profile.zip!, city: profile.city!, phone: profile.phone!, email: profile.email!,
      brewery_name: profile.brewery_name ?? null,
    }, parsed.data.roles, parsed.data.judgeQualifications ?? [])
    if (outcome === "forbidden") return new Response(null, { status: 403, headers: noStore })
    if (outcome === "not-found") return new Response(null, { status: 404, headers: noStore })
    if (outcome === "email-conflict") return new Response(null, { status: 409, headers: noStore })
    if (outcome === "invalid") return new Response(null, { status: 400, headers: noStore })
    return new Response(null, { status: 204, headers: noStore })
  } catch (error) {
    console.error("Next.js admin user update failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}

export async function DELETE(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  try {
    if (!(await isSessionAccountAuthorized(actorId))) return new Response(null, { status: 401, headers: noStore })
    if (!(await isUserAdministrator(actorId))) return new Response(null, { status: 403, headers: noStore })
    const cookie = request.cookies.get("brygge_csrf")?.value
    const csrf = request.headers.get("x-csrf-token")
    if (!cookie || cookie !== csrf) return new Response(null, { status: 403, headers: noStore })
    const { id } = await context.params
    if (!uuidPattern.test(id)) return new Response(null, { status: 400, headers: noStore })
    if (!(await canManageAdminUser(actorId, id))) return new Response(null, { status: 403, headers: noStore })
    const { deleteAdminUser } = await import("@/server/userAdminDatabase")
    const outcome = await deleteAdminUser(id, actorId)
    if (outcome === "forbidden") return new Response(null, { status: 403, headers: noStore })
    if (outcome === "self") return new Response(null, { status: 409, headers: noStore })
    if (outcome === "not-found") return new Response(null, { status: 404, headers: noStore })
    if (outcome === "in-use") return new Response(null, { status: 409, headers: noStore })
    return new Response(null, { status: 204, headers: noStore })
  } catch (error) {
    console.error("Next.js admin user deletion failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
