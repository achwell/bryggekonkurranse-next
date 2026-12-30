import PDFDocument from "pdfkit"
import type { NextRequest } from "next/server"

import { getAuthenticatedUserId } from "@/server/backendSession"
import { getCompetitionReportData } from "@/server/competitionDatabase"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"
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
    const report = await getCompetitionReportData(actorId, id, language)
    if (report === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    if (report === "forbidden") return new Response(null, { status: 403, headers: noStore })
    if (report === "not-found") return new Response(null, { status: 404, headers: noStore })
    const labels = language === "en"
      ? { title: `Competition report – ${report.name}`, subtitle: `Competition report – ${report.rows.length} results`, rank: "Rank", beer: "Beer / brewery", style: "Style", score: "Score", reviews: "Reviews", round: "Round", feedback: "Feedback" }
      : { title: `Konkurranserapport – ${report.name}`, subtitle: `Konkurranserapport – ${report.rows.length} resultater`, rank: "Plass", beer: "Øl / bryggeri", style: "Stil", score: "Poeng", reviews: "Bedømm.", round: "Runde", feedback: "Tilbakemelding" }
    const document = new PDFDocument({ size: "A4", margins: { top: 42, right: 42, bottom: 42, left: 42 }, info: { Title: labels.title } })
    const chunks: Buffer[] = []
    const bytes = new Promise<Buffer>((resolve, reject) => {
      document.on("data", (chunk: Buffer) => chunks.push(chunk))
      document.on("end", () => resolve(Buffer.concat(chunks)))
      document.on("error", reject)
    })
    document.font("Helvetica").fontSize(20).text(report.name, 42, 42, { width: 510 })
    document.moveDown(0.6).fontSize(11).text(labels.subtitle, { width: 510 })
    document.moveDown(1.1).fontSize(9)
    const tableHeader = () => {
      const y = document.y
      document.text(labels.rank, 42, y, { width: 38 })
      document.text(labels.beer, 90, y, { width: 235 })
      document.text(labels.style, 335, y, { width: 125 })
      document.text(labels.score, 465, y, { width: 48 })
      document.text(labels.reviews, 520, y, { width: 42 })
      document.moveDown(1.5)
    }
    tableHeader()
    for (const row of report.rows) {
      if (document.y > 735) { document.addPage(); tableHeader() }
      const y = document.y
      document.font("Helvetica").fontSize(9).text(`${row.rank}.`, 42, y, { width: 38 })
      document.text(`${row.name}${row.breweryName ? ` / ${row.breweryName}` : ""}`, 90, y, { width: 235 })
      document.text(`${row.categoryNumber}${row.styleCode} ${row.styleName}`, 335, y, { width: 125 })
      document.text(Number(row.averageScore).toFixed(2).replace(".", language === "nb" ? "," : "."), 465, y, { width: 48 })
      document.text(String(row.reviewCount), 520, y, { width: 42 })
      document.moveDown(1.1)
      for (const review of report.reviews.get(row.entryId) ?? []) {
        if (document.y > 720) { document.addPage() }
        document.fontSize(8).text(`${review.roundName ?? labels.round} · ${review.score} ${language === "en" ? "points" : "poeng"}`, 90, document.y, { width: 450 })
        document.moveDown(0.8)
        if (review.feedback) {
          document.fontSize(8).text(`${labels.feedback}: ${review.feedback}`, 105, document.y, { width: 435, lineGap: 2 })
          document.moveDown(0.5)
        }
      }
      document.moveDown(0.35)
    }
    document.end()
    return new Response(new Uint8Array(await bytes), {
      headers: {
        ...noStore,
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=konkurranserapport-${id}.pdf`,
      },
    })
  } catch (error) {
    console.error("Next.js competition PDF report download failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
