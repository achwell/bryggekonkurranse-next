import type { NextRequest } from "next/server"

import { zRegistrationWritable } from "@/api/generated/zod.gen"
import { getAuthenticatedUserId } from "@/server/backendSession"
import { isSessionAccountAuthorized } from "@/server/authDatabase"
import { createAdminUser, isUserAdministrator } from "@/server/userAdminDatabase"

export const dynamic = "force-dynamic"
const noStore = { "Cache-Control": "no-store" }

const authorized = async (request: NextRequest) => {
  const userId = await getAuthenticatedUserId(request)
  if (!userId) return { status: 401 as const }
  if (!(await isSessionAccountAuthorized(userId))) return { status: 401 as const }
  return (await isUserAdministrator(userId)) ? { status: 200 as const } : { status: 403 as const }
}

export async function GET(request: NextRequest) {
  const access = await authorized(request)
  if (access.status !== 200) return new Response(null, { status: access.status, headers: noStore })
  try {
    const { listAdminUsers } = await import("@/server/userAdminDatabase")
    return Response.json(await listAdminUsers((await getAuthenticatedUserId(request))!), { headers: noStore })
  } catch (error) {
    console.error("Next.js admin user listing failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}

export async function POST(request: NextRequest) {
  const access = await authorized(request)
  if (access.status !== 200) return new Response(null, { status: access.status, headers: noStore })
  const cookie = request.cookies.get("brygge_csrf")?.value
  const csrf = request.headers.get("x-csrf-token")
  if (!cookie || cookie !== csrf) return new Response(null, { status: 403, headers: noStore })
  let body: unknown
  try { body = await request.json() } catch { return new Response(null, { status: 400, headers: noStore }) }
  const parsed = zRegistrationWritable.safeParse(body)
  if (!parsed.success) return new Response(null, { status: 400, headers: noStore })
  const profile = parsed.data.profile
  if ([profile.first_name, profile.last_name, profile.address, profile.zip, profile.city, profile.phone, profile.email].some((value) => !value?.trim())) {
    return new Response(null, { status: 400, headers: noStore })
  }
  try {
    const organizationId = request.nextUrl.searchParams.get("organizationId") ?? undefined
    if (organizationId && !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu.test(organizationId)) {
      return new Response(null, { status: 400, headers: noStore })
    }
    const result = await createAdminUser({
      first_name: profile.first_name!.trim(), middle_name: profile.middle_name?.trim() || null, last_name: profile.last_name!.trim(),
      address: profile.address!.trim(), zip: profile.zip!.trim(), city: profile.city!.trim(), phone: profile.phone!.trim(), email: profile.email!.trim().toLowerCase(),
      brewery_name: profile.brewery_name?.trim() || null,
    }, parsed.data.password, (await getAuthenticatedUserId(request))!, organizationId)
    if (result === "forbidden") return new Response(null, { status: 403, headers: noStore })
    if (result === "organization-required") return new Response(null, { status: 400, headers: noStore })
    return result === "created" ? new Response(null, { status: 201, headers: noStore }) : new Response(null, { status: 409, headers: noStore })
  } catch (error) {
    console.error("Next.js admin user creation failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
