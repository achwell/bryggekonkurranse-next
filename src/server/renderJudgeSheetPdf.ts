import PDFDocument from "pdfkit"

export type JudgeSheetPdfReview = {
  entryId: string
  entryName: string
  styleCode: string
  styleName: string
  categoryNumber: number
  categoryName: string
  score: number
  feedback: string | null
  roundName: string | null
  sheet: string
  judgeName: string | null
  judgeNumber: number | null
  reviewOrder: number
}

export const renderJudgeSheetPdf = async (input: {
  competition: string
  showJudgeNames: boolean
  reviews: JudgeSheetPdfReview[]
  language: "nb" | "en"
}) => {
  const { competition, showJudgeNames, reviews, language } = input
  const english = language === "en"
  const labels = english
    ? { title: "Judging sheet", sample: "Sample", category: "Category", style: "Style", round: "Round", date: "Date", judge: "Judge", qualification: "Qualification", container: "Container", fill: "Fill", containerComment: "Container comment", aroma: "Aroma", appearance: "Appearance", color: "Color", clarity: "Clarity", particles: "Particles", flavor: "Flavour", mouthfeel: "Mouthfeel", body: "Body", carbonation: "Carbonation", feedback: "Other feedback", score: "Total score", deduction: "Reason for deduction" }
    : { title: "Dommerskjema", sample: "Prøve", category: "Kategori", style: "Øltype", round: "Runde", date: "Dato", judge: "Dommer", qualification: "Kvalifikasjon", container: "Beholder", fill: "Fyllnivå", containerComment: "Kommentar om beholder", aroma: "Aroma", appearance: "Utseende", color: "Farge", clarity: "Klarhet", particles: "Partikler", flavor: "Smak", mouthfeel: "Munnfølelse", body: "Fylde", carbonation: "Kullsyre", feedback: "Andre tilbakemeldinger", score: "Total poengsum", deduction: "Begrunnelse for trekk" }
  const options: Record<string, string[]> = english ? {
    qualification: ["Norbrygg", "BJCP", "SHBF", "Other", "Not certified"], container: ["Glass bottle", "PET bottle", "Can"], fill: ["Low", "Normal", "High", "Filled to the top"],
    color: ["Light straw", "Straw", "Gold", "Amber", "Copper", "Dark copper", "Red brown", "Dark brown", "Brown black", "Black", "Pink", "Red"],
    clarity: ["Clear", "Slight haze", "Moderate haze", "Heavy haze", "Opaque"], body: ["Light", "Medium", "Full"], carbonation: ["Flat", "Low", "Medium", "High", "Overcarbonated"],
  } : {
    qualification: ["Norbrygg", "BJCP", "SHBF", "Annet", "Ikke sertifisert"], container: ["Glassflaske", "PET-flaske", "Boks"], fill: ["Lavt", "Normalt", "Høyt", "Helt til toppen"],
    color: ["Lys strå", "Strå", "Gyllen", "Rav", "Kobber", "Mørk kobber", "Rødbrun", "Mørk brun", "Brunsvart", "Svart", "Rosa", "Rød"],
    clarity: ["Klar", "Lett tåkete", "Moderat tåkete", "Kraftig tåkete", "Ugjennomsiktig"], body: ["Lett", "Middels", "Fyldig"], carbonation: ["Uten kullsyre", "Lav", "Middels", "Høy", "Overkarbonert"],
  }
  const option = (group: string, raw: string) => {
    const index = options[group]?.indexOf(raw) ?? -1
    return index >= 0 ? options[group][index] : raw
  }
  const document = new PDFDocument({ size: "A4", margin: 42, info: { Title: `${labels.title} – ${competition}` } })
  const chunks: Buffer[] = []
  const result = new Promise<Buffer>((resolve, reject) => {
    document.on("data", (chunk: Buffer) => chunks.push(chunk))
    document.on("end", () => resolve(Buffer.concat(chunks)))
    document.on("error", reject)
  })
  const counters = new Map<string, number>()
  for (const row of reviews) {
    let sheet: { assessment: Record<string, unknown> & { qualification: string; container: string; fill: string; containerComment?: string | null; aroma: { score: number | null; description: string; deduction?: string | null }; appearance: { score: number | null; description: string; deduction?: string | null }; color: string; clarity: string; particles: boolean; flavor: { score: number | null; description: string; deduction?: string | null }; mouthfeel: { score: number | null; description: string; deduction?: string | null }; body: string; carbonation: string }; date: string }
    try { sheet = JSON.parse(row.sheet) } catch { continue }
    if (!sheet?.assessment) continue
    const index = (counters.get(row.entryId) ?? 0) + 1
    counters.set(row.entryId, index)
    const a = sheet.assessment
    const code = row.entryId.replaceAll("-", "").slice(0, 12).toUpperCase()
    const judge = showJudgeNames && row.judgeName?.trim() ? row.judgeName : `${english ? "Anonymous no. " : "Anonymisert nr. "}${String(row.judgeNumber ?? index).padStart(3, "0")}`
    document.addPage().font("Helvetica-Bold").fontSize(18).text(`${labels.title} – ${competition}`, { width: 510 })
    document.moveDown(0.5).font("Helvetica").fontSize(10)
    const field = (name: string, value: string | number | null | undefined) => {
      if (value == null || value === "") return
      document.font("Helvetica-Bold").text(`${name}: `, { continued: true }).font("Helvetica").text(String(value), { width: 510 })
    }
    field(labels.sample, code)
    field(labels.category, row.categoryName)
    field(labels.style, `${row.categoryNumber}${row.styleCode} · ${row.styleName}`)
    field(labels.round, row.roundName)
    field(labels.date, sheet.date)
    field(labels.judge, judge)
    document.moveDown(0.35)
    field(labels.qualification, option("qualification", a.qualification))
    field(labels.container, option("container", a.container))
    field(labels.fill, option("fill", a.fill))
    field(labels.containerComment, a.containerComment as string | null)
    const criterion = (label: string, value: { score: number | null; description: string; deduction?: string | null }, max: number) => {
      document.moveDown(0.35).font("Helvetica-Bold").text(`${label}: ${value.score ?? "–"} / ${max}`)
      if (value.description) document.font("Helvetica").text(value.description, { indent: 10, width: 500 })
      if (value.deduction) document.font("Helvetica").text(`${labels.deduction}: ${value.deduction}`, { indent: 10, width: 500 })
    }
    criterion(labels.aroma, a.aroma, 15)
    criterion(labels.appearance, a.appearance, 5)
    field(labels.color, option("color", a.color))
    field(labels.clarity, option("clarity", a.clarity))
    field(labels.particles, a.particles ? (english ? "Yes" : "Ja") : (english ? "No" : "Nei"))
    criterion(labels.flavor, a.flavor, 25)
    criterion(labels.mouthfeel, a.mouthfeel, 5)
    field(labels.body, option("body", a.body))
    field(labels.carbonation, option("carbonation", a.carbonation))
    if (row.feedback) document.moveDown(0.5).font("Helvetica-Bold").text(labels.feedback).font("Helvetica").text(row.feedback, { width: 510 })
    document.moveDown(0.5).font("Helvetica-Bold").fontSize(12).text(`${labels.score}: ${row.score} / 50`)
  }
  document.end()
  return new Uint8Array(await result)
}
