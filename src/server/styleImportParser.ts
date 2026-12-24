import "server-only"

import { XMLParser, XMLValidator } from "fast-xml-parser"
import type { BeerStyleData, StyleCategoryData, StyleVersionWrite } from "@/api/generated/types.gen"

const namespace = "https://norbrygg.no/typedefinisjoner"
const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  trimValues: true,
  parseTagValue: false,
  removeNSPrefix: false,
  allowBooleanAttributes: false,
  processEntities: false,
})

const array = (value: unknown): unknown[] => value == null ? [] : Array.isArray(value) ? value : [value]
const text = (value: unknown): string | undefined => {
  if (typeof value === "string" || typeof value === "number") return String(value).trim() || undefined
  if (value && typeof value === "object" && "#text" in value) return text((value as { "#text": unknown })["#text"])
  return undefined
}
const childText = (node: Record<string, unknown>, key: string) => text(node[key])
const number = (node: Record<string, unknown>, key: string) => {
  const value = childText(node, key)
  if (value === undefined) return undefined
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) throw new Error("invalid number")
  return parsed
}
const nullableProfile = (node: Record<string, unknown> | undefined) => {
  if (!node) return null
  const value = { aroma: childText(node, "aroma") ?? null, look: childText(node, "look") ?? null,
    flavor: childText(node, "flavor") ?? null, mouthfeel: childText(node, "mouthfeel") ?? null, examples: childText(node, "examples") ?? null }
  return Object.values(value).some(Boolean) ? value : null
}

export const parseNorbryggXml = (input: Uint8Array): StyleVersionWrite => {
  const source = new TextDecoder("utf-8", { fatal: true }).decode(input)
  if (/<!DOCTYPE/iu.test(source) || XMLValidator.validate(source) !== true) throw new Error("unrecognized style source")
  const parsed = parser.parse(source) as Record<string, unknown>
  const root = parsed.styles
  if (!root || typeof root !== "object" || Array.isArray(root)) throw new Error("unrecognized style source")
  const rootNode = root as Record<string, unknown>
  if (rootNode["@_xmlns"] !== namespace) throw new Error("unrecognized style source")
  const label = childText(rootNode, "version")
  if (!label || !validDate(label)) throw new Error("unrecognized style source")
  const categories: StyleCategoryData[] = array(rootNode.type).map((rawCategory, index) => {
    if (!rawCategory || typeof rawCategory !== "object" || Array.isArray(rawCategory)) throw new Error("unrecognized style source")
    const category = rawCategory as Record<string, unknown>
    const name = childText(category, "type_name")
    if (!name) throw new Error("unrecognized style source")
    const rawNumber = childText(category, "type_number")
    const categoryNumber = rawNumber === undefined ? index + 1 : Number(rawNumber)
    if (!Number.isInteger(categoryNumber)) throw new Error("unrecognized style source")
    const styles: BeerStyleData[] = array(category.style).map((rawStyle) => {
      if (!rawStyle || typeof rawStyle !== "object" || Array.isArray(rawStyle)) throw new Error("unrecognized style source")
      const style = rawStyle as Record<string, unknown>
      const code = childText(style, "style_letter")
      const styleName = childText(style, "name")
      if (!code || !styleName) throw new Error("unrecognized style source")
      const updated = childText(style, "updated")
      if (updated && !validDate(updated)) throw new Error("unrecognized style source")
      const vitalsNode = array(style.vitals)
      const profileNode = array(style.profile)
      if (vitalsNode.length > 1 || profileNode.length > 1) throw new Error("unrecognized style source")
      const vitalsData = vitalsNode[0] && typeof vitalsNode[0] === "object" ? vitalsNode[0] as Record<string, unknown> : undefined
      const vitals = vitalsData ? {
        ogMin: number(vitalsData, "og_min") ?? null, ogMax: number(vitalsData, "og_max") ?? null,
        fgMin: number(vitalsData, "fg_min") ?? null, fgMax: number(vitalsData, "fg_max") ?? null,
        abvMin: number(vitalsData, "abv_min") ?? null, abvMax: number(vitalsData, "abv_max") ?? null,
        ibuMin: number(vitalsData, "ibu_min") ?? null, ibuMax: number(vitalsData, "ibu_max") ?? null,
        ebcMin: number(vitalsData, "ebc_min") ?? null, ebcMax: number(vitalsData, "ebc_max") ?? null,
      } : null
      const normalizedVitals = vitals && Object.values(vitals).some((value) => value !== null) ? vitals : null
      const profileData = profileNode[0] && typeof profileNode[0] === "object" ? profileNode[0] as Record<string, unknown> : undefined
      return { code, name: styleName, updated: updated ?? null, updatedNotes: childText(style, "updated_notes") ?? null,
        notes: childText(style, "notes") ?? null, vitals: normalizedVitals, profile: nullableProfile(profileData), entryFields: [] }
    })
    if (!styles.length) throw new Error("unrecognized style source")
    return { number: categoryNumber, name, styles }
  })
  if (!categories.length) throw new Error("unrecognized style source")
  return { label, categories }
}

const validDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/u.test(value) &&
  new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value

export const inspectStyleSourceFile = (file: File) => {
  if (file.size > 12 * 1024 * 1024) return "too-large" as const
  if (file.name.toLowerCase().endsWith(".xml") || file.type.includes("xml")) return "xml" as const
  if (file.name.toLowerCase().endsWith(".pdf") || file.type === "application/pdf") return "pdf" as const
  return "unsupported" as const
}
