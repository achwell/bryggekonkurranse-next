import type { NextRequest } from "next/server"
import { z } from "zod"

import { getAuthenticatedUserId } from "@/server/backendSession"
import { listCompetitionPage } from "@/server/competitionDatabase"

export const dynamic = "force-dynamic"
const noStore = { "Cache-Control": "no-store" }
const compatibleUuid = z.string().regex(/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu)
const integer = (value: string | null, fallback: number) => {
  const parsed = Number.parseInt(value ?? "", 10)
  return Number.isFinite(parsed) ? parsed : fallback
}

export async function GET(request: NextRequest) {
  const actorId = getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const query = request.nextUrl.searchParams
  const rawOrganizationId = query.get("organizationId")
  if (rawOrganizationId && !compatibleUuid.safeParse(rawOrganizationId).success) {
    return new Response(null, { status: 400, headers: noStore })
  }
  const archivedValue = query.get("archived")
  try {
    const result = await listCompetitionPage(actorId, {
      organizationId: rawOrganizationId ?? undefined,
      archived: archivedValue === "true" ? true : archivedValue === "false" ? false : undefined,
      page: Math.max(0, integer(query.get("page"), 0)),
      size: Math.min(100, Math.max(1, integer(query.get("size"), 25))),
      search: query.get("search") ?? "",
      sort: query.get("sort") ?? "name",
      direction: query.get("direction") ?? "asc",
    })
    if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    if (result === "forbidden") return new Response(null, { status: 403, headers: noStore })
    return Response.json(result, { headers: noStore })
  } catch (error) {
    console.error("Next.js competition page lookup failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
