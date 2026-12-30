import PDFDocument from "pdfkit"
import type { NextRequest } from "next/server"

import { getAuthenticatedUserId } from "@/server/backendSession"
import { getCompetitionJudgeSheetData } from "@/server/competitionDatabase"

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
  const requestedLanguage = request.nextUrl.searchParams.get("lang")
  if (requestedLanguage !== null && requestedLanguage !== "en" && requestedLanguage !== "nb") {
    return new Response(null, { status: 400, headers: noStore })
  }
  const language = requestedLanguage ?? (request.headers.get("accept-language")?.toLowerCase().startsWith("en") ? "en" : "nb")
  try {
    const data = await getCompetitionJudgeSheetData(actorId, id)
    if (data === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    if (data === "forbidden") return new Response(null, { status: 403, headers: noStore })
    if (data === "not-found") return new Response(null, { status: 404, headers: noStore })
    const labels = language === "en"
      ? { title: "Judging sheet", sample: "Sample", category: "Category", style: "Style", round: "Round", date: "Date", judge: "Judge", qualification: "Qualification", container: "Container", fill: "Fill", containerComment: "Container comment", aroma: "Aroma", appearance: "Appearance", color: "Color", clarity: "Clarity", particles: "Particles", flavor: "Flavour", mouthfeel: "Mouthfeel", body: "Body", carbonation: "Carbonation", feedback: "Other feedback", score: "Total score", deduction: "Reason for deduction" }
      : { title: "Dommerskjema", sample: "Prøve", category: "Kategori", style: "Øltype", round: "Runde", date: "Dato", judge: "Dommer", qualification: "Kvalifikasjon", container: "Beholder", fill: "Fyllnivå", containerComment: "Kommentar om beholder", aroma: "Aroma", appearance: "Utseende", color: "Farge", clarity: "Klarhet", particles: "Partikler", flavor: "Smak", mouthfeel: "Munnfølelse", body: "Fylde", carbonation: "Kullsyre", feedback: "Andre tilbakemeldinger", score: "Total poengsum", deduction: "Begrunnelse for trekk" }
    const optionSets: Record<string, string[]> = language === "en" ? {
      qualification: ["Norbrygg", "BJCP", "SHBF", "Other", "Not certified"], container: ["Glass bottle", "PET bottle", "Can"], fill: ["Low", "Normal", "High", "Filled to the top"],
      color: ["Light straw", "Straw", "Gold", "Amber", "Copper", "Dark copper", "Red brown", "Dark brown", "Brown black", "Black", "Pink", "Red"],
      clarity: ["Clear", "Slight haze", "Moderate haze", "Heavy haze", "Opaque"], body: ["Light", "Medium", "Full"], carbonation: ["Flat", "Low", "Medium", "High", "Overcarbonated"],
    } : {
      qualification: ["Norbrygg", "BJCP", "SHBF", "Annet", "Ikke sertifisert"], container: ["Glassflaske", "PET-flaske", "Boks"], fill: ["Lavt", "Normalt", "Høyt", "Helt til toppen"],
      color: ["Lys strå", "Strå", "Gyllen", "Rav", "Kobber", "Mørk kobber", "Rødbrun", "Mørk brun", "Brunsvart", "Svart", "Rosa", "Rød"],
      clarity: ["Klar", "Lett tåkete", "Moderat tåkete", "Kraftig tåkete", "Ugjennomsiktig"], body: ["Lett", "Middels", "Fyldig"], carbonation: ["Uten kullsyre", "Lav", "Middels", "Høy", "Overkarbonert"],
    }
    const translate = (group: string, value: string) => optionSets[group]?.[Math.max(0, optionSets[group].indexOf(value))] ?? value
    const document = new PDFDocument({ size: "A4", margin: 42, info: { Title: `${labels.title} – ${data.competition}` } })
    const chunks: Buffer[] = []
    const bytes = new Promise<Buffer>((resolve, reject) => {
      document.on("data", (chunk: Buffer) => chunks.push(chunk))
      document.on("end", () => resolve(Buffer.concat(chunks)))
      document.on("error", reject)
    })
    const sheetIndexByEntry = new Map<string, number>()
    for (const row of data.reviews) {
      let sheet: { assessment: { qualification: string; container: string; fill: string; containerComment?: string | null; aroma: { score: number | null; description: string; deduction?: string | null }; appearance: { score: number | null; description: string; deduction?: string | null }; color: string; clarity: string; particles: boolean; flavor: { score: number | null; description: string; deduction?: string | null }; mouthfeel: { score: number | null; description: string; deduction?: string | null }; body: string; carbonation: string }; date: string }
      try { sheet = JSON.parse(row.sheet) } catch { continue }
      if (!sheet?.assessment) continue
      const index = (sheetIndexByEntry.get(row.entryId) ?? 0) + 1
      sheetIndexByEntry.set(row.entryId, index)
      const entryCode = row.entryId.replaceAll("-", "").slice(0, 12).toUpperCase()
      const judgeLabel = data.showJudgeNames && row.judgeName?.trim()
        ? row.judgeName
        : `${language === "en" ? "Anonymous no. " : "Anonymisert nr. "}${String(row.judgeNumber ?? index).padStart(3, "0")}`
      document.addPage().font("Helvetica-Bold").fontSize(18).text(`${labels.title} – ${data.competition}`)
      document.moveDown(0.5).font("Helvetica").fontSize(10)
      const field = (label: string, value: string | number | null | undefined) => {
        if (value == null || value === "") return
        document.font("Helvetica-Bold").text(`${label}: `, { continued: true }).font("Helvetica").text(String(value), { width: 510 })
      }
      const assessment = sheet.assessment
      field(labels.sample, entryCode)
      field(labels.category, row.categoryName)
      field(labels.style, `${row.categoryNumber}${row.styleCode} · ${row.styleName}`)
      field(labels.round, row.roundName ?? undefined)
      field(labels.date, sheet.date)
      field(labels.judge, judgeLabel)
      document.moveDown(0.4)
      field(labels.qualification, translate("qualification", assessment.qualification))
      field(labels.container, translate("container", assessment.container))
      field(labels.fill, translate("fill", assessment.fill))
      field(labels.containerComment, assessment.containerComment)
      const criterion = (name: string, item: { score: number | null; description: string; deduction?: string | null }, max: number) => {
        document.moveDown(0.45).font("Helvetica-Bold").text(`${name}: ${item.score ?? "–"} / ${max}`)
        if (item.description) document.font("Helvetica").text(item.description, { indent: 10, width: 500 })
        if (item.deduction) document.font("Helvetica").text(`${labels.deduction}: ${item.deduction}`, { indent: 10, width: 500 })
      }
      criterion(labels.aroma, assessment.aroma, 15)
      criterion(labels.appearance, assessment.appearance, 5)
      field(labels.color, translate("color", assessment.color))
      field(labels.clarity, translate("clarity", assessment.clarity))
      field(labels.particles, assessment.particles ? (language === "en" ? "Yes" : "Ja") : (language === "en" ? "No" : "Nei"))
      criterion(labels.flavor, assessment.flavor, 25)
      criterion(labels.mouthfeel, assessment.mouthfeel, 5)
      field(labels.body, translate("body", assessment.body))
      field(labels.carbonation, translate("carbonation", assessment.carbonation))
      if (row.feedback) { document.moveDown(0.6).font("Helvetica-Bold").text(labels.feedback); document.font("Helvetica").text(row.feedback, { width: 510 }) }
      document.moveDown(0.6).font("Helvetica-Bold").fontSize(12).text(`${labels.score}: ${row.score} / 50`)
    }
    document.end()
    return new Response(new Uint8Array(await bytes), {
      headers: {
        ...noStore,
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=dommerskjema-konkurranse-${id}.pdf`,
      },
    })
  } catch (error) {
    console.error("Next.js competition judge sheets download failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
