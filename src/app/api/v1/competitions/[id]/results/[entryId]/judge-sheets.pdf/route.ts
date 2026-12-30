import type { NextRequest } from "next/server"

import { getAuthenticatedUserId } from "@/server/backendSession"
import { getPublishedEntryJudgeSheetData } from "@/server/competitionDatabase"
import { renderJudgeSheetPdf } from "@/server/renderJudgeSheetPdf"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"
type Context = { params: Promise<{ id: string; entryId: string }> }
const noStore = { "Cache-Control": "no-store" }
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu

export async function GET(request: NextRequest, context: Context) {
  const actorId = await getAuthenticatedUserId(request)
  if (!actorId) return new Response(null, { status: 401, headers: noStore })
  const { id, entryId } = await context.params
  if (!uuid.test(id) || !uuid.test(entryId)) return new Response(null, { status: 400, headers: noStore })
  const roundId = request.nextUrl.searchParams.get("roundId") ?? undefined
  const requestedLanguage = request.nextUrl.searchParams.get("lang")
  if (requestedLanguage !== null && requestedLanguage !== "en" && requestedLanguage !== "nb") {
    return new Response(null, { status: 400, headers: noStore })
  }
  const language = requestedLanguage ?? (request.headers.get("accept-language")?.toLowerCase().startsWith("en") ? "en" : "nb")
  try {
    const data = await getPublishedEntryJudgeSheetData(actorId, id, entryId, roundId)
    if (data === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    if (data === "not-found") return new Response(null, { status: 404, headers: noStore })
    const reviews = data.reviews.map((review) => ({ entryId, entryName: data.row.name, styleCode: data.row.styleCode,
      styleName: data.row.styleName, categoryNumber: data.row.categoryNumber, categoryName: data.row.categoryName,
      score: review.score, feedback: review.feedback, roundName: review.roundName, sheet: review.sheet,
      judgeName: review.judgeName, judgeNumber: review.judgeNumber, reviewOrder: review.reviewOrder }))
    const pdf = await renderJudgeSheetPdf({ competition: data.competition, showJudgeNames: data.showJudgeNames, reviews, language })
    return new Response(pdf, {
      headers: { ...noStore, "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename=dommerskjema-${entryId}.pdf` },
    })
  } catch (error) {
    console.error("Next.js published entry judge sheet download failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
