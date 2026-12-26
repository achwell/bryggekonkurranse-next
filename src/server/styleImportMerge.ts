import { createHash } from "node:crypto"

import type { BeerStyleData, StyleCategoryData, StyleImportConflict, StyleVersionDetails, StyleVersionWrite } from "@/api/generated/types.gen"

export type StyleImportChoice = "LOCAL" | "IMPORT"
type Source = { stored: StyleVersionWrite; imported?: StyleVersionWrite | null }
type Review = { version: { label: string; categories: StyleCategoryData[] }; conflicts: StyleImportConflict[]; revision: string }

const compact = (value: string | null | undefined) => (value ?? "").replace(/\s/gu, "")
const equal = (first: string | null | undefined, second: string | null | undefined) => compact(first) === compact(second)
const ranges = [
  ["og", "ogMin", "ogMax"], ["fg", "fgMin", "fgMax"], ["abv", "abvMin", "abvMax"],
  ["ibu", "ibuMin", "ibuMax"], ["ebc", "ebcMin", "ebcMax"],
] as const

export const reviewStyleImport = (
  incoming: StyleVersionWrite,
  previous: StyleVersionDetails | undefined,
  source: Source | undefined,
  choices: Record<string, StyleImportChoice> = {},
  positionalCodes = false,
): Review => {
  const normalizeCategories = (categories: StyleVersionWrite["categories"]) => categories.map((category) => ({
    number: category.number, name: category.name,
    styles: category.styles.map((style) => ({ ...style, entryFields: style.entryFields ?? [] })),
  }))
  const normalizedIncoming = { label: incoming.label, categories: incoming.categories.map((category) => ({
    number: category.number, name: category.name,
    styles: category.styles.map((style) => ({ ...style, entryFields: style.entryFields ?? [] })),
  })) }
  const categoryKey = (category: { number: number; name: string }) => positionalCodes ? category.name.replace(/\s/gu, "") : String(category.number)
  const styleKey = (style: BeerStyleData) => positionalCodes ? style.name.replace(/\s/gu, "") : style.code
  const storedCategoryKey = (category: { number: number; name: string }, hasImportSource: boolean) =>
    hasImportSource && category.number === 35 && category.name === "APPENDIX B: LOCAL STYLES" ? "99" : categoryKey(category)
  const group = <T>(items: T[], key: (item: T) => string) => {
    const result = new Map<string, T[]>()
    for (const item of items) result.set(key(item), [...(result.get(key(item)) ?? []), item])
    return result
  }
  const hasImportSource = source?.imported != null
  const previousCategories = group(previous?.categories ?? [], (category) => storedCategoryKey(category, hasImportSource))
  const baselineCategories = group(normalizeCategories(source?.stored.categories ?? []), (category) => storedCategoryKey(category, hasImportSource))
  const importedCategories = group(normalizeCategories(source?.imported?.categories ?? []), categoryKey)
  const conflicts: StyleImportConflict[] = []
  const mergeText = (category: number, style: BeerStyleData, field: string, baseline: string | null | undefined,
    parsed: string | null | undefined, local: string | null | undefined, fresh: string | null | undefined) => {
    if (equal(local, baseline)) return fresh ?? null
    if (equal(local, fresh) || equal(fresh, parsed)) return local ?? null
    const key = `${category}:${style.code}:${field}`
    conflicts.push({ key, categoryNumber: category, styleCode: style.code, styleName: style.name, field,
      source: parsed ?? null, local: local ?? null, incoming: fresh ?? null })
    return choices[key] === "LOCAL" ? local ?? null : fresh ?? null
  }
  const mergeStyle = (categoryNumber: number, style: BeerStyleData, local?: BeerStyleData, baseline?: BeerStyleData,
    importedBaseline?: BeerStyleData): BeerStyleData => {
    if (!local) return style
    if (!baseline) return { ...style, entryFields: style.entryFields?.length ? style.entryFields : local.entryFields }
    const parsed = importedBaseline ?? baseline
    const profileKeys = ["aroma", "look", "flavor", "mouthfeel", "examples"] as const
    const baselineProfile = baseline.profile ?? {}
    const parsedProfile = parsed.profile ?? {}
    const localProfile = local.profile ?? {}
    const incomingProfile = style.profile ?? {}
    const profile = Object.fromEntries(profileKeys.map((field) => [field, mergeText(categoryNumber, style, field,
      baselineProfile[field], parsedProfile[field], localProfile[field], incomingProfile[field])])) as NonNullable<BeerStyleData["profile"]>
    const vitals = { ...(style.vitals ?? {}) } as NonNullable<BeerStyleData["vitals"]>
    const baselineVitals = baseline.vitals ?? {}
    const parsedVitals = parsed.vitals ?? {}
    const localVitals = local.vitals ?? {}
    const incomingVitals = style.vitals ?? {}
    for (const [field, minKey, maxKey] of ranges) {
      const baseMin = baselineVitals[minKey] ?? null, baseMax = baselineVitals[maxKey] ?? null
      const parsedMin = parsedVitals[minKey] ?? null, parsedMax = parsedVitals[maxKey] ?? null
      const localMin = localVitals[minKey] ?? null, localMax = localVitals[maxKey] ?? null
      const freshMin = incomingVitals[minKey] ?? null, freshMax = incomingVitals[maxKey] ?? null
      const localMinChanged = localMin !== baseMin, localMaxChanged = localMax !== baseMax
      const freshMinChanged = freshMin !== parsedMin, freshMaxChanged = freshMax !== parsedMax
      let minimum = localMinChanged ? localMin : freshMin
      let maximum = localMaxChanged ? localMax : freshMax
      const conflict = (localMinChanged && freshMinChanged && localMin !== freshMin) || (localMaxChanged && freshMaxChanged && localMax !== freshMax)
      if (conflict || minimum != null && maximum != null && minimum > maximum) {
        const key = `${categoryNumber}:${style.code}:${field}`
        const rangeText = (min: number | null, max: number | null) => min == null && max == null ? null : `${min ?? "–"} – ${max ?? "–"}`
        conflicts.push({ key, categoryNumber, styleCode: style.code, styleName: style.name, field,
          source: rangeText(parsedMin, parsedMax), local: rangeText(localMin, localMax), incoming: rangeText(freshMin, freshMax) })
        if (choices[key] === "LOCAL") { minimum = localMin; maximum = localMax }
        else { minimum = freshMin; maximum = freshMax }
      }
      vitals[minKey] = minimum
      vitals[maxKey] = maximum
    }
    const mergedProfile = profileKeys.map((key) => profile[key]).some((value) => value != null) ? profile : null
    const mergedVitals = ranges.some(([, min, max]) => vitals[min] != null || vitals[max] != null) ? vitals : null
    return {
      ...style,
      notes: mergeText(categoryNumber, style, "notes", baseline.notes, parsed.notes, local.notes, style.notes),
      updatedNotes: mergeText(categoryNumber, style, "updatedNotes", baseline.updatedNotes, parsed.updatedNotes, local.updatedNotes, style.updatedNotes),
      profile: mergedProfile,
      vitals: mergedVitals,
      entryFields: style.entryFields?.length ? style.entryFields : local.entryFields,
    }
  }
  const incomingCategories = group(normalizedIncoming.categories, categoryKey)
  const categories: StyleCategoryData[] = normalizedIncoming.categories.map((category) => {
    const key = categoryKey(category)
    const old = previousCategories.get(key)?.length === 1 ? previousCategories.get(key)?.[0] : undefined
    const original = baselineCategories.get(key)?.length === 1 ? baselineCategories.get(key)?.[0] : undefined
    const lastImport = importedCategories.get(key)?.length === 1 ? importedCategories.get(key)?.[0] : undefined
    if (!old || incomingCategories.get(key)?.length !== 1) return category
    const importByKey = group(lastImport?.styles ?? [], styleKey)
    const importFileStylesByKey = importByKey
    const storedStyleKey = (candidate: BeerStyleData) => {
      if (!hasImportSource || positionalCodes) return styleKey(candidate)
      const legacyCode = /^[MC](\d+)([A-Z])$/u.exec(candidate.code)
      if (legacyCode?.[1] !== String(category.number)) return styleKey(candidate)
      const importedMatches = importFileStylesByKey.get(legacyCode[2]) ?? []
      return importedMatches.length === 1 && importedMatches[0].name === candidate.name ? legacyCode[2] : styleKey(candidate)
    }
    const oldByKey = group(old.styles, storedStyleKey)
    const originalByKey = group(original?.styles ?? [], storedStyleKey)
    const incomingStyles = group(category.styles, styleKey)
    return { ...category, styles: category.styles.map((style) => {
      const styleMatchKey = styleKey(style)
      if (incomingStyles.get(styleMatchKey)?.length !== 1) return style
      const saved = oldByKey.get(styleMatchKey)?.length === 1 ? oldByKey.get(styleMatchKey)?.[0] : undefined
      if (!saved) {
        const sameName = old.styles.filter((candidate) => candidate.name.trim().toLowerCase() === style.name.trim().toLowerCase())
        return sameName.length === 1 && !(style.entryFields?.length) ? { ...style, entryFields: sameName[0].entryFields } : style
      }
      return mergeStyle(category.number, style, saved,
        originalByKey.get(styleMatchKey)?.length === 1 ? originalByKey.get(styleMatchKey)?.[0] : undefined,
        importByKey.get(styleMatchKey)?.length === 1 ? importByKey.get(styleMatchKey)?.[0] : undefined)
    }) }
  })
  const version = { ...normalizedIncoming, categories }
  const revision = createHash("sha256").update(JSON.stringify([previous ?? null, source ?? null, incoming, positionalCodes])).digest("hex")
  return { version, conflicts, revision }
}

export type { Review as StyleImportReview }
