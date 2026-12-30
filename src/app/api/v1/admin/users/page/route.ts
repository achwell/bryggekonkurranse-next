import type { NextRequest } from "next/server"

import { getAuthenticatedUserId } from "@/server/backendSession"
import { isSessionAccountAuthorized } from "@/server/authDatabase"
import { isUserAdministrator, listAdminUsersPage } from "@/server/userAdminDatabase"

export const dynamic = "force-dynamic"
const noStore = { "Cache-Control": "no-store" }
const integer = (value: string | null, fallback: number) => {
  const parsed = Number.parseInt(value ?? "", 10)
  return Number.isFinite(parsed) ? parsed : fallback
}

export async function GET(request: NextRequest) {
  const userId = await getAuthenticatedUserId(request)
  if (!userId) return new Response(null, { status: 401, headers: noStore })
  try {
    if (!(await isSessionAccountAuthorized(userId))) return new Response(null, { status: 401, headers: noStore })
    if (!(await isUserAdministrator(userId))) return new Response(null, { status: 403, headers: noStore })
    const search = request.nextUrl.searchParams
    return Response.json(await listAdminUsersPage({
      page: integer(search.get("page"), 0),
      size: integer(search.get("size"), 25),
      search: search.get("search") ?? "",
      roles: search.get("roles") ?? "",
      sort: search.get("sort") ?? "displayName",
      direction: search.get("direction") ?? "asc",
    }, userId), { headers: noStore })
  } catch (error) {
    console.error("Next.js paginated admin user listing failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
