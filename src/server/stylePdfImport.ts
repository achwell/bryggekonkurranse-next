import "server-only"

import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs"
import type { BeverageType, BeerStyleData, StyleCategoryData, StyleProfileData, StyleVersionWrite, StyleVitalsData } from "@/api/generated/types.gen"

type PdfPageText = { text: string; pages: number }
const para = (value: string) => value.replace(/(?<=\w)-\s*\n\s*(?=\p{Ll})/gu, "-").replace(/\s+/gu, " ").trim()
const range = (text: string, prefix: string, number = "\\d+(?:\\.\\d+)?"): [number | null, number | null] => {
  const found = new RegExp(`(?:${prefix})\\s*(${number})\\s*%?\\s*(?:[-–—]\\s*(${number}))?`, "iu").exec(text)
  const minimum = found ? Number(found[1]) : null
  return [minimum, found?.[2] ? Number(found[2]) : minimum]
}
const vitalRanges = (og: [number | null, number | null], fg: [number | null, number | null], abv: [number | null, number | null], ibu: [number | null, number | null], ebc: [number | null, number | null]): StyleVitalsData | null => {
  const gravity = (value: number | null) => value == null ? null : value < 2 ? Math.round(value * 1000) : value
  const result: StyleVitalsData = { ogMin: gravity(og[0]), ogMax: gravity(og[1]), fgMin: gravity(fg[0]), fgMax: gravity(fg[1]),
    abvMin: abv[0], abvMax: abv[1], ibuMin: ibu[0], ibuMax: ibu[1],
    ebcMin: ebc[0] == null ? null : Math.round(ebc[0] * 1970) / 1000, ebcMax: ebc[1] == null ? null : Math.round(ebc[1] * 1970) / 1000 }
  return Object.values(result).some((value) => value != null) ? result : null
}

const extractPdfText = async (bytes: Uint8Array): Promise<PdfPageText> => {
  const loadingTask = getDocument({ data: bytes, useSystemFonts: true, stopAtErrors: true })
  const document = await loadingTask.promise
  try {
    if (document.numPages < 1 || document.numPages > 1500) throw new Error("invalid pdf")
    const pages: string[] = []
    let size = 0
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber)
      const content = await page.getTextContent()
      const lines = content.items.flatMap((item) => "str" in item ? [item.str] : [])
      const text = lines.join("\n")
      size += text.length
      if (size > 5_000_000) throw new Error("pdf too large")
      pages.push(text)
    }
    return { text: pages.join("\n"), pages: document.numPages }
  } finally { await loadingTask.destroy() }
}

const bjcpStyle = (code: string, name: string, lines: string[]): BeerStyleData => {
  const text = lines.join("\n")
  const headings = [...text.matchAll(/^(Overall Impression|Aroma\/Flavor|Aroma and Flavor|Aroma|Appearance|Flavor|Mouthfeel|Comments|History|Characteristic Ingredients|Ingredients|Style Comparison|Entry Instructions|Varieties|Vital Statistics|Commercial Examples|Tags):?[ \t]*$/gmu)]
  if (!headings.length) throw new Error("invalid BJCP content")
  const fields = new Map<string, string>()
  headings.forEach((header, index) => fields.set(header[1], para(text.slice((header.index ?? 0) + header[0].length, headings[index + 1]?.index ?? text.length))))
  const stats = fields.get("Vital Statistics") ?? ""
  const profileKeys = new Set(["Aroma", "Aroma/Flavor", "Aroma and Flavor", "Appearance", "Flavor", "Mouthfeel", "Commercial Examples"])
  const preamble = para(text.slice(0, headings[0].index))
  const notes = [preamble, ...[...fields].filter(([key]) => !profileKeys.has(key)).map(([key, value]) => value ? `${key}: ${value}` : "")].filter(Boolean).join("\n\n")
  const shared = fields.get("Aroma/Flavor") ?? fields.get("Aroma and Flavor")
  return { code, name, updated: null, updatedNotes: null, notes: notes || null,
    vitals: vitalRanges(range(stats, "\\bOG:\\s*", "[01]\\.\\d{3}"), range(stats, "\\bFG:\\s*", "[01]\\.\\d{3}"),
      range(stats, "\\bABV:\\s*"), range(stats, "\\bIBUs?:\\s*"), range(stats, "\\bSRM:\\s*").map((v) => v == null ? null : v) as [number | null, number | null]),
    profile: { aroma: fields.get("Aroma") ?? shared ?? null, look: fields.get("Appearance") ?? null,
      flavor: fields.get("Flavor") ?? shared ?? null, mouthfeel: fields.get("Mouthfeel") ?? null, examples: fields.get("Commercial Examples") ?? null }, entryFields: [] }
}

const parseBjcp = (text: string, beverage: BeverageType, requested?: string, defaultEdition?: string): StyleVersionWrite => {
  const editions = [...text.matchAll(/^BJCP (\d{4}) (Beer|Mead|Cider)\s*$/gmu)]
  const heading = editions.map((value, index) => ({ value, index })).filter(({ value }) => value[2].toUpperCase() === beverage && (requested ?? defaultEdition) == null || value[1] === (requested ?? defaultEdition))
    .filter(({ value }) => value[2].toUpperCase() === beverage).sort((a, b) => b.value[1].localeCompare(a.value[1]))[0]
  if (!heading) throw new Error("BJCP edition missing")
  const index = editions.indexOf(heading.value)
  const start = (heading.value.index ?? 0) + heading.value[0].length
  const end = editions[index + 1]?.index ?? text.length
  const prefix = beverage === "BEER" ? "" : beverage === "MEAD" ? "M" : "C"
  const categories: Array<{ number: number; name: string; styles: Array<{ code: string; name: string; lines: string[] }> }> = []
  let current: { code: string; name: string; lines: string[] } | undefined
  let appendix = false
  const categoryPattern = /^([CM]?)(\d{1,2})\. ([\p{Lu}\d][\p{Lu}\d &/'()–-]+)$/u
  const stylePattern = /^([CMX]?)(\d{1,2})([A-Z])?\. (\S.*)$/u
  const variantPattern = /^(Specialty IPA|Historical Beer): (\S.*)$/u
  for (const raw of text.slice(start, end).split(/\r?\n/u)) {
    const line = raw.trim()
    if (!line || line.startsWith("https://styles.bjcp.org/") || /^\d{1,2}\.\d{1,2}\.\d{4},.*Style Guidelines$/u.test(line)) continue
    if (line.startsWith("1. Styles Sorted Using") || line === "Style Index") { appendix = true; current = undefined }
    const categoryMatch = categoryPattern.exec(line), styleMatch = stylePattern.exec(line), variant = variantPattern.exec(line)
    const category = categories.at(-1)
    if (appendix && beverage === "BEER" && styleMatch?.[1] === "X" && !styleMatch[3]) {
      const local = category?.number === 99 ? category : { number: 99, name: "Local Styles", styles: [] }
      if (local !== category) categories.push(local)
      current = { code: `X${styleMatch[2]}`, name: styleMatch[4], lines: [] }; local.styles.push(current)
    } else if (appendix && category?.number !== 99) continue
    else if (categoryMatch && categoryMatch[1] === prefix && Number(categoryMatch[2]) === categories.length + 1) {
      categories.push({ number: Number(categoryMatch[2]), name: categoryMatch[3], styles: [] }); current = undefined
    } else if (!appendix && category && styleMatch && styleMatch[1] === prefix && Number(styleMatch[2]) === category.number && styleMatch[3]) {
      if (!current || current.code !== styleMatch[3] || current.name !== styleMatch[4] || current.lines.length) {
        current = { code: styleMatch[3], name: styleMatch[4], lines: [] }; category.styles.push(current)
      }
    } else if (!appendix && beverage === "BEER" && category && variant && (category.number === 21 && variant[1] === "Specialty IPA" || category.number === 27 && variant[1] === "Historical Beer")) {
      const name = variant[2], prefixCode = category.number === 21 ? "B" : ""
      current = { code: (prefixCode + name.toUpperCase().replace(/[^A-Z0-9]/gu, "")).slice(0, 16), name, lines: [] }; category.styles.push(current)
    } else if (current) current.lines.push(line)
  }
  if (categories[0]?.number !== 1 || categories.some((category) => !category.styles.length) || categories.length < (beverage === "BEER" ? 30 : 2)) throw new Error("invalid BJCP catalog")
  return { label: heading.value[1], categories: categories.map((category) => ({ number: category.number, name: category.name,
    styles: category.styles.map((style) => bjcpStyle(style.code, style.name, style.lines)) })) }
}

const parseNorbryggPdf = (text: string, edition: string): StyleVersionWrite => {
  const lines = text.split(/\r?\n/u).map((line) => line.replace(/\u00a0/gu, " ").trim()).filter(Boolean)
  const categoryHeading = /^(\d{1,2})\s+(.+)$/u, styleHeading = /^(\d{1,2})([A-Z])\s+(.+)$/u
  const statsStart = lines.indexOf("OG FG Alk. % IBU EBC")
  if (statsStart <= 0) throw new Error("invalid Norbrygg PDF")
  let start = -1
  for (let index = statsStart - 1; index >= 0; index -= 1) if (categoryHeading.test(lines[index])) { start = index; break }
  if (start < 0) throw new Error("invalid Norbrygg PDF")
  const names = new Map<number, string>(), blocks: Array<{ number: number; code: string; name: string; lines: string[] }> = []
  let categoryNumber: number | undefined, current: { number: number; code: string; name: string; lines: string[] } | undefined
  const finish = () => { if (current) blocks.push(current); current = undefined }
  for (const line of lines.slice(start)) {
    const style = styleHeading.exec(line), category = categoryHeading.exec(line)
    if (style) { finish(); categoryNumber = Number(style[1]); names.set(categoryNumber, names.get(categoryNumber) ?? ""); current = { number: categoryNumber, code: style[2], name: style[3], lines: [] } }
    else if (category) { finish(); categoryNumber = Number(category[1]); names.set(categoryNumber, names.get(categoryNumber) ?? category[2]) }
    else if (current) current.lines.push(line)
  }
  finish()
  const mapBlock = (code: string, name: string, block: string[]): BeerStyleData => {
    const profileKeys: Record<string, keyof StyleProfileData> = { Aroma: "aroma", "Farge/utseende": "look", "Smak": "flavor", Kropp: "mouthfeel", Eksempler: "examples" }
    let current = "notes", updated: string | null = null, updatedNotes: string | null = null, vitals: StyleVitalsData | null = null, statsNext = false
    const fields = new Map<string, string[]>()
    for (const line of block) {
      const update = /^Oppdatert:\s*(\d{4}-\d{2}-\d{2})\.?\s*(.*)$/u.exec(line)
      if (update) { updated = update[1]; updatedNotes = update[2].trim() || null; current = "notes"; continue }
      if (line === "OG FG Alk. % IBU EBC") { statsNext = true; continue }
      if (statsNext) {
        const columns = line.split(/\s+/u).slice(0, 5)
        if (columns.length === 5) {
          const get = (column: string): [number | null, number | null] => {
            const values = [...column.matchAll(/\d+(?:[,.]\d+)?/gu)].map((value) => Number(value[0].replace(",", ".")))
            const min = values[0] ?? null, max = values[1] ?? (/[–-]/u.test(column) ? null : min)
            return [min, max]
          }
          const og = get(columns[0]), fg = get(columns[1]), abv = get(columns[2]), ibu = get(columns[3]), ebc = get(columns[4])
          const gravity = (value: number | null) => value == null ? null : value < 100 ? value * 1000 : value
          vitals = { ogMin: gravity(og[0]), ogMax: gravity(og[1]), fgMin: gravity(fg[0]), fgMax: gravity(fg[1]), abvMin: abv[0], abvMax: abv[1], ibuMin: ibu[0], ibuMax: ibu[1], ebcMin: ebc[0], ebcMax: ebc[1] }
        }
        statsNext = false; current = "notes"; continue
      }
      const section = Object.entries(profileKeys).find(([heading]) => line === heading)?.[1]
      if (section) current = section
      else fields.set(current, [...(fields.get(current) ?? []), line])
    }
    const value = (key: string) => fields.get(key)?.join(" ").trim() || null
    const profile = { aroma: value("aroma"), look: value("look"), flavor: value("flavor"), mouthfeel: value("mouthfeel"), examples: value("examples") }
    return { code, name, updated, updatedNotes, notes: value("notes"), vitals: vitals && Object.values(vitals).some((v) => v != null) ? vitals : null,
      profile: Object.values(profile).some(Boolean) ? profile : null, entryFields: [] }
  }
  const grouped = new Map<number, BeerStyleData[]>()
  for (const block of blocks) grouped.set(block.number, [...(grouped.get(block.number) ?? []), mapBlock(block.code, block.name, block.lines)])
  const categories = [...grouped].map(([number, styles]) => ({ number, name: names.get(number) ?? "", styles }))
  const lastRegularStyle = lines.findLastIndex((line) => line.startsWith("12C "))
  const examplesStart = lines.findIndex((line, index) => index >= Math.max(0, lastRegularStyle) && line === "Eksempler")
  if (examplesStart >= 0) {
    const body = lines.slice(examplesStart + 1)
    const updates = body.flatMap((line, index) => /^Oppdatert:\s*\d{4}-\d{2}-\d{2}/u.test(line) ? [index] : [])
    const addonNames = ["Frukt/grønnsaksøl", "Krydret øl", "Trelagret øl", "Andre røykøl", "Andre tilsetninger"]
    const additions = updates.slice(0, addonNames.length).map((lineIndex, index) => {
      const end = updates[index + 1] ?? body.length
      return mapBlock(String(index + 1), addonNames[index], body.slice(lineIndex, end))
    })
    if (additions.length) categories.push({ number: 13, name: "Tilsetninger i basis typedefinisjoner", styles: additions })
  }
  if (!categories.length || categories.some((category) => !category.name || !category.styles.length)) throw new Error("invalid Norbrygg PDF")
  return { label: edition, categories }
}

const parseBaPdf = (text: string): StyleVersionWrite => {
  const lines = text.split(/\r?\n/u).map((line) => line.trim()).filter(Boolean)
  const label = lines.slice(0, 10).map((line) => /^(\d{4}) Beer Style Guidelines$/u.exec(line)?.[1]).find(Boolean)
  const contents = lines.indexOf("Table of Contents"), bodyStart = lines.indexOf("ALE STYLES")
  if (!label || contents < 0 || bodyStart <= contents) throw new Error("invalid BA PDF")
  const toc = /^(.+?)\s*\.{3,}\s*\d+$/u
  const headings = lines.slice(contents + 1, bodyStart).map((line) => toc.exec(line)?.[1]).filter((value): value is string => !!value)
  if (headings.length < 20) throw new Error("invalid BA PDF")
  const body = lines.slice(bodyStart), located: Array<{ name: string; start: number; count: number }> = []
  let next = 0
  const key = (value: string) => value.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "")
  for (const name of headings) {
    const target = key(name)
    let found: { start: number; count: number } | undefined
    for (let start = next; start < body.length && !found; start += 1) for (let count = 1; count <= 3 && start + count <= body.length; count += 1) {
      if (key(body.slice(start, start + count).join("")) === target) { found = { start, count }; break }
    }
    if (!found) throw new Error("invalid BA heading")
    located.push({ name, ...found }); next = found.start + found.count
  }
  const groups: Array<{ name: string; styles: BeerStyleData[] }> = []
  for (let index = 0; index < located.length; index += 1) {
    const heading = located[index]
    if (/ Origin /u.test(` ${heading.name} `)) groups.push({ name: heading.name, styles: [] })
    else if (!["Ale Styles", "Lager Styles", "Hybrid/Mixed Lagers or Ales"].includes(heading.name)) {
      const target = groups.at(-1); if (!target) throw new Error("invalid BA groups")
      const stop = located[index + 1]?.start ?? body.length
      const content = body.slice(heading.start + heading.count, stop).filter((line) => !/^\d+$/u.test(line)).join("\n")
      const statsStart = content.search(/^Original Gravity/mu), stats = statsStart < 0 ? "" : content.slice(statsStart), prose = statsStart < 0 ? content : content.slice(0, statsStart)
      const fields = new Map<string, string>()
      const fieldPattern = /^(Color|Clarity|Perceived Malt Aroma & Flavor|Perceived Hop Aroma & Flavor|Perceived [Bb]itterness|Fermentation Characteristics|Body):\s*/gmu
      const matches = [...prose.matchAll(fieldPattern)]
      matches.forEach((match, idx) => fields.set(match[1].toLowerCase(), para(prose.slice((match.index ?? 0) + match[0].length, matches[idx + 1]?.index ?? prose.length))))
      const combine = (...keys: string[]) => keys.map((field) => fields.get(field.toLowerCase()) ? `${field}: ${fields.get(field.toLowerCase())}` : "").filter(Boolean).join("\n") || null
      target.styles.push({ code: `S${String(target.styles.length + 1).padStart(2, "0")}`, name: heading.name, updated: null, updatedNotes: null,
        notes: content || null,
        vitals: vitalRanges(range(stats, "Original Gravity\\s*(?:\\([^)]*\\))?\\s*", "[01]\\.\\d{3}"),
          range(stats, "(?:Final Gravity|Apparent Extract)\\s*(?:\\([^)]*\\))?\\s*", "[01]\\.\\d{3}"),
          range(stats, "\\((?=[\\d.]+%?(?:\\s*[-–—]\\s*[\\d.]+)?%\\))"), range(stats, "Hop Bitterness\\s*\\(IBU\\)\\s*"),
          range(stats, "Color SRM\\s*\\(EBC\\)\\s*").map((value) => value == null ? null : Math.round(value * 1970) / 1000) as [number | null, number | null]),
        profile: { aroma: combine("Perceived Malt Aroma & Flavor", "Perceived Hop Aroma & Flavor"), look: combine("Color", "Clarity"),
          flavor: combine("Perceived Malt Aroma & Flavor", "Perceived Hop Aroma & Flavor", "Perceived bitterness"), mouthfeel: combine("Body", "Fermentation Characteristics"), examples: null }, entryFields: [] })
    }
  }
  if (!groups.length || groups.some((group) => !group.styles.length)) throw new Error("invalid BA groups")
  return { label, categories: groups.map((group, index) => ({ number: index + 1, name: group.name, styles: group.styles })) }
}

export const parseStylePdf = async (bytes: Uint8Array, beverage: BeverageType, edition?: string, defaultBjcpEdition?: string) => {
  if (new TextDecoder().decode(bytes.subarray(0, 5)) !== "%PDF-") throw new Error("invalid PDF")
  const pdf = await extractPdfText(bytes)
  const cover = pdf.text.split(/\n/u).slice(0, 50).join("\n")
  const isBa = cover.includes("Brewers Association") && /\d{4} Beer Style Guidelines/u.test(cover)
  const isBjcp = cover.includes("styles.bjcp.org/") && cover.includes("Beer Judge Certification Program")
  const norbryggEdition = /Utgave\s+(\d{4}-\d{2}-\d{2})/u.exec(cover)?.[1]
  if (isBa && beverage === "BEER" && !edition) return { format: "Brewers Association PDF", edition: (pdf.text.match(/\b(\d{4}) Beer Style Guidelines/u)?.[1] ?? ""), version: parseBaPdf(pdf.text), positionalCodes: true }
  if (isBjcp) {
    const version = parseBjcp(pdf.text, beverage, edition, defaultBjcpEdition)
    return { format: "BJCP PDF", edition: version.label, version, positionalCodes: false }
  }
  if (norbryggEdition && beverage === "BEER" && !edition) return { format: "Norbrygg PDF", edition: norbryggEdition,
    version: parseNorbryggPdf(pdf.text, norbryggEdition), positionalCodes: false }
  throw new Error("unrecognized PDF")
}
