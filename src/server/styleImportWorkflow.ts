import "server-only"

import type { StyleImportPreview, StyleVersionWrite } from "@/api/generated/types.gen"
import { databasePool } from "@/server/authDatabase"
import { getStyleImportContext, styleVersionLabelInUse, validateStyleVersionInput } from "@/server/styleVersionDatabase"
import { inspectStyleSourceFile, parseNorbryggXml } from "@/server/styleImportParser"
import { parseStylePdf } from "@/server/stylePdfImport"
import { reviewStyleImport, type StyleImportChoice } from "@/server/styleImportMerge"

export type StyleImportInspection = { version: StyleVersionWrite; format: string; edition: string; positionalCodes: boolean }

export const inspectStyleImportFile = async (guidelineId: string, file: File, label?: string, edition?: string, defaultBjcpEdition?: string): Promise<StyleImportInspection | "too-large" | "unsupported" | "not-found" | "invalid"> => {
  const format = inspectStyleSourceFile(file)
  if (format === "too-large" || format === "unsupported") return format
  const guidelines = await databasePool().query<Array<{ beverageType: string }>>(
    "SELECT beverage_type AS beverageType FROM style_guidelines WHERE id=? LIMIT 1", [guidelineId],
  )
  if (!guidelines.length) return "not-found"
  try {
    const bytes = new Uint8Array(await file.arrayBuffer())
    let parsed: StyleVersionWrite
    let sourceFormat: string
    let sourceEdition: string
    let positionalCodes = false
    if (format === "xml") {
      if (guidelines[0].beverageType !== "BEER" || edition?.trim()) return "unsupported"
      parsed = parseNorbryggXml(bytes)
      sourceFormat = "Norbrygg XML"
      sourceEdition = parsed.label
    } else {
      const result = await parseStylePdf(bytes, guidelines[0].beverageType as "BEER" | "MEAD" | "CIDER", edition?.trim() || undefined, defaultBjcpEdition)
      parsed = result.version
      sourceFormat = result.format
      sourceEdition = result.edition
      positionalCodes = result.positionalCodes
    }
    const selectedLabel = label?.trim() || parsed.label
    if (!selectedLabel || selectedLabel.length > 80) return "invalid"
    const version = { ...parsed, label: selectedLabel }
    if (!validateStyleVersionInput(version)) return "invalid"
    return { version, format: sourceFormat, edition: sourceEdition, positionalCodes }
  } catch {
    return "invalid"
  }
}

export const previewStyleImport = async (guidelineId: string, inspected: StyleImportInspection): Promise<StyleImportPreview | "not-found"> => {
  const context = await getStyleImportContext(guidelineId)
  if (context === "not-found") return "not-found"
  const review = reviewStyleImport(inspected.version, context.previous, context.source, {}, inspected.positionalCodes)
  return {
    format: inspected.format,
    edition: inspected.edition,
    versionLabel: inspected.version.label,
    categoryCount: review.version.categories.length,
    styleCount: review.version.categories.reduce((total, category) => total + category.styles.length, 0),
    categories: review.version.categories,
    versionNameInUse: await styleVersionLabelInUse(guidelineId, inspected.version.label),
    previousVersion: context.previousSummary ?? null,
    conflicts: review.conflicts,
    revision: review.revision,
    previousSourceAvailable: context.source !== undefined,
  }
}

export const commitStyleImport = async (
  guidelineId: string,
  inspected: StyleImportInspection,
  resolution: { revision: string; choices: Record<string, StyleImportChoice> } | undefined,
) => {
  const context = await getStyleImportContext(guidelineId)
  if (context === "not-found") return "not-found" as const
  const choices = resolution?.choices ?? {}
  const review = reviewStyleImport(inspected.version, context.previous, context.source, choices, inspected.positionalCodes)
  const conflictKeys = review.conflicts.map(({ key }) => key)
  if (resolution && (resolution.revision !== review.revision || Object.keys(choices).sort().join("\0") !== [...conflictKeys].sort().join("\0"))) return "review-required" as const
  if (!resolution && conflictKeys.length) return "review-required" as const
  if (await styleVersionLabelInUse(guidelineId, inspected.version.label)) return "conflict" as const
  return await import("@/server/styleVersionDatabase").then(({ createImportedStyleVersion }) =>
    createImportedStyleVersion(guidelineId, review.version as unknown as StyleVersionWrite, inspected.version))
}
