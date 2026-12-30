import type { NextRequest } from "next/server"
import { z } from "zod"

import { getAuthenticatedUserId } from "@/server/backendSession"
import { listCompetitionArchiveAccess } from "@/server/competitionDatabase"

export const dynamic = "force-dynamic"
const noStore = { "Cache-Control": "no-store" }
const compatibleUuid = z.string().regex(/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu)

export async function GET(request: NextRequest) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const organizationId = request.nextUrl.searchParams.get("organizationId")
  if (organizationId && !compatibleUuid.safeParse(organizationId).success) {
    return new Response(null, { status: 400, headers: noStore })
  }
  try {
    const result = await listCompetitionArchiveAccess(actorId, organizationId ?? undefined)
    if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    if (result === "forbidden") return new Response(null, { status: 403, headers: noStore })
    return Response.json(result, { headers: noStore })
  } catch (error) {
    console.error("Next.js competition archive access lookup failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
