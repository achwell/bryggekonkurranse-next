import type { NextRequest } from "next/server"

import { getAuthenticatedUserId } from "@/server/backendSession"
import { downloadCompetitionReportCsv } from "@/server/competitionDatabase"

export const dynamic = "force-dynamic"
type Context = { params: Promise<{ id: string }> }
const noStore = { "Cache-Control": "no-store" }
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu

export async function GET(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const { id } = await context.params
  if (!uuid.test(id)) return new Response(null, { status: 400, headers: noStore })
  const language = request.headers.get("accept-language")?.toLowerCase().startsWith("en") ? "en" : "nb"
  try {
    const result = await downloadCompetitionReportCsv(actorId, id, language)
    if (result === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    if (result === "forbidden") return new Response(null, { status: 403, headers: noStore })
    if (result === "not-found") return new Response(null, { status: 404, headers: noStore })
    return new Response(result, {
      headers: {
        ...noStore,
        "Content-Type": "text/csv; charset=UTF-8",
        "Content-Disposition": `attachment; filename=konkurranserapport-${id}.csv`,
      },
    })
  } catch (error) {
    console.error("Next.js competition CSV report download failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
