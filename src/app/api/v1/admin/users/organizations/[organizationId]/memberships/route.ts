import type { NextRequest } from "next/server"

import { zSetMembershipBody } from "@/api/generated/zod.gen"
import { getAuthenticatedUserId } from "@/server/backendSession"
import { isSessionAccountAuthorized } from "@/server/authDatabase"
import {
  listOrganizationMemberships,
  organizationMembershipAccess,
  saveOrganizationMembership,
} from "@/server/organizationAdminDatabase"

export const dynamic = "force-dynamic"

type Context = { params: Promise<{ organizationId: string }> }
const noStore = { "Cache-Control": "no-store" }
const uuidPattern = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu

const getAuthorization = async (request: NextRequest, organizationId: string) => {
  const userId = await getAuthenticatedUserId(request)
  if (!userId) return { status: 401 as const }
  if (!(await isSessionAccountAuthorized(userId))) return { status: 401 as const }
  const access = await organizationMembershipAccess(organizationId, userId)
  if (access === "not-found") return { status: 404 as const }
  if (access === "forbidden") return { status: 403 as const }
  return { status: 200 as const, userId }
}

const hasValidCsrf = (request: NextRequest) => {
  const cookie = request.cookies.get("brygge_csrf")?.value
  const header = request.headers.get("x-csrf-token")
  return Boolean(cookie && header && cookie === header)
}

export async function GET(request: NextRequest, context: Context) {
  const { organizationId } = await context.params
  if (!uuidPattern.test(organizationId)) return new Response(null, { status: 400, headers: noStore })
  try {
    const authorization = await getAuthorization(request, organizationId)
    if (authorization.status !== 200) return new Response(null, { status: authorization.status, headers: noStore })
    return Response.json(await listOrganizationMemberships(organizationId), { headers: noStore })
  } catch (error) {
    console.error("Next.js organization membership lookup failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}

export async function PUT(request: NextRequest, context: Context) {
  const { organizationId } = await context.params
  if (!uuidPattern.test(organizationId)) return new Response(null, { status: 400, headers: noStore })
  try {
    const authorization = await getAuthorization(request, organizationId)
    if (authorization.status !== 200) return new Response(null, { status: authorization.status, headers: noStore })
    if (!hasValidCsrf(request)) return new Response(null, { status: 403, headers: noStore })
    let body: unknown
    try {
      body = await request.json()
    } catch {
      return new Response(null, { status: 400, headers: noStore })
    }
    const parsed = zSetMembershipBody.safeParse(body)
    if (!parsed.success) return new Response(null, { status: 400, headers: noStore })
    const outcome = await saveOrganizationMembership(organizationId, authorization.userId, {
      ...parsed.data,
      member: parsed.data.member ?? true,
      roles: [...new Set(parsed.data.roles)],
    })
    if (outcome === "organization-not-found") return new Response(null, { status: 404, headers: noStore })
    if (outcome === "user-not-found") return new Response(null, { status: 404, headers: noStore })
    if (outcome === "tenant-mismatch") return new Response(null, { status: 403, headers: noStore })
    return new Response(null, { status: 200, headers: noStore })
  } catch (error) {
    console.error("Next.js organization membership update failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
