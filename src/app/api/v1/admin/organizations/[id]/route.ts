import type { NextRequest } from "next/server"

import { zOrganizationWrite } from "@/api/generated/zod.gen"
import { getAuthenticatedUserId } from "@/server/backendSession"
import { isSessionAccountAuthorized } from "@/server/authDatabase"
import { deleteOrganization, isMasterUser, updateOrganization } from "@/server/organizationAdminDatabase"

export const dynamic = "force-dynamic"

type Context = { params: Promise<{ id: string }> }
const noStore = { "Cache-Control": "no-store" }
const uuidPattern = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu

const authorize = async (request: NextRequest) => {
  const userId = await getAuthenticatedUserId(request)
  if (!userId) return 401
  if (!(await isSessionAccountAuthorized(userId))) return 401
  return (await isMasterUser(userId)) ? 200 : 403
}

const validCsrf = (request: NextRequest) => {
  const cookie = request.cookies.get("brygge_csrf")?.value
  const header = request.headers.get("x-csrf-token")
  return Boolean(cookie && header && cookie === header)
}

export async function PUT(request: NextRequest, context: Context) {
  const status = await authorize(request)
  if (status !== 200) return new Response(null, { status, headers: noStore })
  if (!validCsrf(request)) return new Response(null, { status: 403, headers: noStore })
  const { id } = await context.params
  if (!uuidPattern.test(id)) return new Response(null, { status: 400, headers: noStore })
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return new Response(null, { status: 400, headers: noStore })
  }
  const parsed = zOrganizationWrite.safeParse(body)
  if (!parsed.success || !parsed.data.name.trim()) return new Response(null, { status: 400, headers: noStore })
  try {
    const organization = await updateOrganization(id, parsed.data.name.trim(), parsed.data.organizationNumber, parsed.data.logoDataUrl ?? null)
    return organization ? Response.json(organization, { headers: noStore }) : new Response(null, { status: 404, headers: noStore })
  } catch (error) {
    const statusCode = typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY" ? 409 : 503
    if (statusCode === 503) console.error("Next.js organization update failed", error)
    return new Response(null, { status: statusCode, headers: noStore })
  }
}

export async function DELETE(request: NextRequest, context: Context) {
  const status = await authorize(request)
  if (status !== 200) return new Response(null, { status, headers: noStore })
  if (!validCsrf(request)) return new Response(null, { status: 403, headers: noStore })
  const { id } = await context.params
  if (!uuidPattern.test(id)) return new Response(null, { status: 400, headers: noStore })
  try {
    return await deleteOrganization(id)
      ? new Response(null, { status: 204, headers: noStore })
      : new Response(null, { status: 404, headers: noStore })
  } catch (error) {
    const referenced = typeof error === "object" && error !== null && "code" in error && error.code === "ER_ROW_IS_REFERENCED_2"
    if (referenced) return new Response(null, { status: 409, headers: noStore })
    console.error("Next.js organization deletion failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
