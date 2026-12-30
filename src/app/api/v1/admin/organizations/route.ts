import type { NextRequest } from "next/server"

import { zOrganizationWrite } from "@/api/generated/zod.gen"
import { getAuthenticatedUserId } from "@/server/backendSession"
import { isSessionAccountAuthorized } from "@/server/authDatabase"
import { createOrganization, isMasterUser, listOrganizations } from "@/server/organizationAdminDatabase"

export const dynamic = "force-dynamic"

const noStore = { "Cache-Control": "no-store" }

const accessStatus = async (request: NextRequest) => {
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

const readOrganization = async (request: NextRequest) => {
  try {
    const value: unknown = await request.json()
    const parsed = zOrganizationWrite.safeParse(value)
    if (!parsed.success || !parsed.data.name.trim()) return undefined
    return {
      name: parsed.data.name.trim(),
      organizationNumber: parsed.data.organizationNumber,
      logoDataUrl: parsed.data.logoDataUrl ?? null,
    }
  } catch {
    return undefined
  }
}

export async function GET(request: NextRequest) {
  const status = await accessStatus(request)
  if (status !== 200) return new Response(null, { status, headers: noStore })
  try {
    return Response.json(await listOrganizations(), { headers: noStore })
  } catch (error) {
    console.error("Next.js organization listing failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}

export async function POST(request: NextRequest) {
  const status = await accessStatus(request)
  if (status !== 200) return new Response(null, { status, headers: noStore })
  if (!validCsrf(request)) return new Response(null, { status: 403, headers: noStore })
  const organization = await readOrganization(request)
  if (!organization) return new Response(null, { status: 400, headers: noStore })
  try {
    return Response.json(await createOrganization(organization.name, organization.organizationNumber, organization.logoDataUrl), {
      status: 201,
      headers: noStore,
    })
  } catch (error) {
    const statusCode = typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY" ? 409 : 503
    if (statusCode === 503) console.error("Next.js organization creation failed", error)
    return new Response(null, { status: statusCode, headers: noStore })
  }
}
