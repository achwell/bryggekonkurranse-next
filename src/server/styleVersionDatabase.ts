import "server-only"

import { createHash, randomUUID } from "node:crypto"

import type { BeerStyleData, StyleCategoryData, StyleVersionDetails, StyleVersionWrite, StyleVitalsData } from "@/api/generated/types.gen"
import { databasePool } from "@/server/authDatabase"

type Connection = Awaited<ReturnType<ReturnType<typeof databasePool>["getConnection"]>>
type NormalizedStyle = Omit<BeerStyleData, "entryFields"> & { entryFields: BeerStyleData["entryFields"] }
type NormalizedCategory = { number: number; name: string; styles: NormalizedStyle[] }
type NormalizedVersionWrite = { label: string; categories: NormalizedCategory[] }
type RawStyle = Omit<BeerStyleData, "entryFields" | "vitals" | "profile" | "updated"> & {
  id: string; categoryId: string; updated: string | Date | null
  ogMin: number | null; ogMax: number | null; fgMin: number | null; fgMax: number | null
  abvMin: number | null; abvMax: number | null; ibuMin: number | null; ibuMax: number | null; ebcMin: number | null; ebcMax: number | null
  aroma: string | null; look: string | null; flavor: string | null; mouthfeel: string | null; examples: string | null
}

const hashDetails = (value: StyleVersionDetails) => `"${createHash("sha256").update(JSON.stringify(value)).digest("hex")}"`
export const styleVersionEtag = (value: StyleVersionDetails) => hashDetails(value)
const validLocalDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/u.test(value)) return false
  const parsed = new Date(`${value}T00:00:00.000Z`)
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}
const normalizeWrite = (body: StyleVersionWrite): NormalizedVersionWrite => ({
  label: body.label.trim(),
  categories: body.categories.map((category) => ({
    number: category.number,
    name: category.name.trim(),
    styles: category.styles.map((style) => ({
      ...style,
      name: style.name.trim(),
      entryFields: (style.entryFields ?? []).map((field) => ({ ...field, id: field.id.toLowerCase(), label: field.label.trim() })),
    })),
  })),
})

const getDetails = async (connection: Connection, versionId: string): Promise<StyleVersionDetails | undefined> => {
  const versions = await connection.query<Array<{ id: string; label: string }>>(
    "SELECT id, label FROM style_guideline_versions WHERE id=? LIMIT 1", [versionId],
  )
  const version = versions[0]
  if (!version) return undefined
  const categories = await connection.query<Array<{ id: string; number: number; name: string }>>(
    "SELECT id, category_number AS number, name FROM style_categories WHERE version_id=? ORDER BY category_number", [versionId],
  )
  const styles = categories.length ? await connection.query<RawStyle[]>(
    `SELECT s.id, s.category_id AS categoryId, s.style_code AS code, s.name, s.updated, s.updated_notes AS updatedNotes, s.notes,
     s.og_min AS ogMin, s.og_max AS ogMax, s.fg_min AS fgMin, s.fg_max AS fgMax, s.abv_min AS abvMin, s.abv_max AS abvMax,
     s.ibu_min AS ibuMin, s.ibu_max AS ibuMax, s.ebc_min AS ebcMin, s.ebc_max AS ebcMax,
     s.aroma, s.look, s.flavor, s.mouthfeel, s.examples FROM beer_styles s WHERE s.version_id=? ORDER BY s.category_id, s.style_code`, [versionId],
  ) : []
  const fields = styles.length ? await connection.query<Array<{ styleId: string; fieldId: string; label: string; type: "TEXT" | "BASE_STYLE"; required: number | boolean; fieldOrder: number }>>(
    `SELECT style_id AS styleId, field_id AS fieldId, label, field_type AS type, is_required AS required, field_order AS fieldOrder
     FROM style_entry_fields WHERE style_id IN (${styles.map(() => "?").join(",")}) ORDER BY style_id, field_order`, styles.map(({ id }) => id),
  ) : []
  const fieldsByStyle = new Map<string, typeof fields>()
  for (const field of fields) fieldsByStyle.set(field.styleId, [...(fieldsByStyle.get(field.styleId) ?? []), field])
  const stylesByCategory = new Map<string, RawStyle[]>()
  for (const style of styles) stylesByCategory.set(style.categoryId, [...(stylesByCategory.get(style.categoryId) ?? []), style])
  const hasValues = (value: Record<string, number | null>) => Object.values(value).some((item) => item !== null)
  const mappedCategories: StyleCategoryData[] = categories.map((category) => ({
    number: category.number,
    name: category.name,
    styles: (stylesByCategory.get(category.id) ?? []).map((style) => {
      const vitals: StyleVitalsData = { ogMin: style.ogMin, ogMax: style.ogMax, fgMin: style.fgMin, fgMax: style.fgMax,
        abvMin: style.abvMin, abvMax: style.abvMax, ibuMin: style.ibuMin, ibuMax: style.ibuMax, ebcMin: style.ebcMin, ebcMax: style.ebcMax }
      const profile = { aroma: style.aroma, look: style.look, flavor: style.flavor, mouthfeel: style.mouthfeel, examples: style.examples }
      const updated = style.updated instanceof Date ? style.updated.toISOString().slice(0, 10) : style.updated
      return {
        code: style.code, name: style.name, updated, updatedNotes: style.updatedNotes, notes: style.notes,
        vitals: hasValues(vitals) ? vitals : null,
        profile: Object.values(profile).some((item) => item !== null) ? profile : null,
        entryFields: (fieldsByStyle.get(style.id) ?? []).map((field) => ({ id: field.fieldId, label: field.label, type: field.type, required: field.required === true || field.required === 1 })),
      }
    }),
  }))
  return { id: version.id, label: version.label, categories: mappedCategories }
}

export const validateStyleVersionInput = (body: StyleVersionWrite) => {
  if (!body.label.trim() || body.label.length > 80) return false
  const categoryNumbers = new Set<number>()
  for (const category of body.categories) {
    if (!Number.isInteger(category.number) || category.number <= 0 || !category.name.trim() || category.name.length > 160 || categoryNumbers.has(category.number)) return false
    categoryNumbers.add(category.number)
    const codes = new Set<string>()
    for (const style of category.styles) {
      if (!/^[A-Z0-9]{1,16}$/u.test(style.code) || !style.name.trim() || style.name.length > 160 || codes.has(style.code)) return false
      if (style.updated != null && !validLocalDate(style.updated)) return false
      codes.add(style.code)
      const fieldIds = new Set<string>()
      const entryFields = style.entryFields ?? []
      for (const field of entryFields) {
        const fieldId = field.id.toLowerCase()
        if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu.test(field.id) || !field.label.trim() ||
          field.label.length > 120 || fieldIds.has(fieldId)) return false
        fieldIds.add(fieldId)
      }
      if (entryFields.length > 30) return false
      if (style.updatedNotes && style.updatedNotes.length > 8000 || style.notes && style.notes.length > 8000) return false
      if (style.profile && Object.values(style.profile).some((text) => text != null && text.length > 8000)) return false
      const vitals = style.vitals
      if (vitals && Object.values(vitals).some((value) => value != null &&
        (!Number.isFinite(value) || Math.abs(value) >= 100000 || Number(value.toFixed(3)) !== value))) return false
      if (vitals && [[vitals.ogMin, vitals.ogMax], [vitals.fgMin, vitals.fgMax], [vitals.abvMin, vitals.abvMax],
        [vitals.ibuMin, vitals.ibuMax], [vitals.ebcMin, vitals.ebcMax]].some(([min, max]) => min != null && max != null && min > max)) return false
    }
  }
  return true
}

const insertStyles = async (connection: Connection, versionId: string, categoryId: string, styles: NormalizedStyle[]) => {
  for (const style of styles) {
    const styleId = randomUUID()
    const vitals = style.vitals
    const profile = style.profile
    await connection.query(
      `INSERT INTO beer_styles (id, category_id, version_id, style_code, name, updated, updated_notes, notes,
       og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [styleId, categoryId, versionId, style.code, style.name.trim(), style.updated ?? null, style.updatedNotes ?? null, style.notes ?? null,
        vitals?.ogMin ?? null, vitals?.ogMax ?? null, vitals?.fgMin ?? null, vitals?.fgMax ?? null, vitals?.abvMin ?? null,
        vitals?.abvMax ?? null, vitals?.ibuMin ?? null, vitals?.ibuMax ?? null, vitals?.ebcMin ?? null, vitals?.ebcMax ?? null,
        profile?.aroma ?? null, profile?.look ?? null, profile?.flavor ?? null, profile?.mouthfeel ?? null, profile?.examples ?? null],
    )
    for (const [fieldOrder, field] of style.entryFields.entries()) {
      await connection.query("INSERT INTO style_entry_fields (style_id, field_order, field_id, label, field_type, is_required) VALUES (?, ?, ?, ?, ?, ?)",
        [styleId, fieldOrder, field.id, field.label.trim(), field.type, field.required])
    }
  }
}

const insertCategories = async (connection: Connection, versionId: string, categories: NormalizedCategory[]) => {
  for (const category of categories) {
    const categoryId = randomUUID()
    await connection.query("INSERT INTO style_categories (id, version_id, category_number, name) VALUES (?, ?, ?, ?)",
      [categoryId, versionId, category.number, category.name.trim()])
    await insertStyles(connection, versionId, categoryId, category.styles)
  }
}

const saveSourceSnapshot = async (connection: Connection, versionId: string, source: NormalizedVersionWrite) => {
  await connection.query(
    "INSERT INTO style_version_sources (version_id, source_json, original_file) VALUES (?, ?, FALSE)", [versionId, JSON.stringify(source)],
  )
}

const duplicateVersion = (error: unknown) => (error as { code?: string }).code === "ER_DUP_ENTRY"
const blockedVersionUse = (error: unknown) => ["ER_ROW_IS_REFERENCED_2", "ER_NO_REFERENCED_ROW_2"].includes((error as { code?: string }).code ?? "")

export const getStyleVersionData = async (guidelineId: string, versionId: string) => {
  const connection = await databasePool().getConnection()
  try {
    const guidelines = await connection.query<Array<{ id: string }>>("SELECT id FROM style_guidelines WHERE id=? LIMIT 1", [guidelineId])
    if (!guidelines.length) return undefined
    const version = await getDetails(connection, versionId)
    return version && await connection.query<Array<{ found: number | boolean }>>(
      "SELECT EXISTS(SELECT 1 FROM style_guideline_versions WHERE id=? AND guideline_id=?) AS found", [versionId, guidelineId],
    ).then((rows) => rows[0]?.found === true || rows[0]?.found === 1) ? version : undefined
  } finally { connection.release() }
}

export const createStyleVersion = async (guidelineId: string, input: StyleVersionWrite) => {
  if (!validateStyleVersionInput(input)) return "invalid" as const
  const body = normalizeWrite(input)
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const guidelines = await connection.query<Array<{ id: string }>>("SELECT id FROM style_guidelines WHERE id=? LIMIT 1 FOR UPDATE", [guidelineId])
    if (!guidelines.length) { await connection.rollback(); return "not-found" as const }
    const versionId = randomUUID()
    await connection.query("INSERT INTO style_guideline_versions (id, guideline_id, label) VALUES (?, ?, ?)", [versionId, guidelineId, body.label])
    await insertCategories(connection, versionId, body.categories)
    await saveSourceSnapshot(connection, versionId, body)
    await connection.query(
      `INSERT INTO style_guideline_default_versions (guideline_id, version_id) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE version_id=VALUES(version_id)`, [guidelineId, versionId],
    )
    const details = await getDetails(connection, versionId)
    if (!details) throw new Error("Created style version could not be loaded")
    await connection.commit()
    return { details, etag: hashDetails(details) }
  } catch (error) {
    await connection.rollback()
    if (duplicateVersion(error)) return "conflict" as const
    throw error
  } finally { connection.release() }
}

export const updateStyleVersion = async (guidelineId: string, versionId: string, input: StyleVersionWrite, ifMatch?: string) => {
  if (!validateStyleVersionInput(input)) return "invalid" as const
  const body = normalizeWrite(input)
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const guidelines = await connection.query<Array<{ id: string }>>("SELECT id FROM style_guidelines WHERE id=? LIMIT 1 FOR UPDATE", [guidelineId])
    if (!guidelines.length) { await connection.rollback(); return "not-found" as const }
    const versions = await connection.query<Array<{ id: string; label: string }>>(
      "SELECT id, label FROM style_guideline_versions WHERE guideline_id=? AND id=? LIMIT 1 FOR UPDATE", [guidelineId, versionId],
    )
    if (!versions.length) { await connection.rollback(); return "not-found" as const }
    const current = await getDetails(connection, versionId)
    if (!current) { await connection.rollback(); return "not-found" as const }
    if (ifMatch !== undefined && !ifMatch.split(",").some((tag) => tag.trim() === "*" || tag.trim() === hashDetails(current))) {
      await connection.rollback()
      return "precondition-failed" as const
    }
    const duplicate = await connection.query<Array<{ found: number | boolean }>>(
      "SELECT EXISTS(SELECT 1 FROM style_guideline_versions WHERE guideline_id=? AND label=? AND id<>?) AS found", [guidelineId, body.label, versionId],
    )
    if (duplicate[0]?.found === true || duplicate[0]?.found === 1) { await connection.rollback(); return "conflict" as const }
    const sources = await connection.query<Array<{ id: string }>>("SELECT version_id AS id FROM style_version_sources WHERE version_id=? LIMIT 1", [versionId])
    if (!sources.length) await saveSourceSnapshot(connection, versionId, { label: current.label, categories: current.categories })
    const existingCategories = await connection.query<Array<{ id: string; number: number }>>(
      "SELECT id, category_number AS number FROM style_categories WHERE version_id=? FOR UPDATE", [versionId],
    )
    const requestedNumbers = new Set(body.categories.map(({ number }) => number))
    for (const category of existingCategories) {
      if (!requestedNumbers.has(category.number)) {
        await connection.query("DELETE FROM style_categories WHERE id=?", [category.id])
        continue
      }
      const data = body.categories.find(({ number }) => number === category.number)!
      await connection.query("UPDATE style_categories SET name=? WHERE id=?", [data.name, category.id])
      await connection.query("DELETE FROM beer_styles WHERE category_id=?", [category.id])
      await insertStyles(connection, versionId, category.id, data.styles)
    }
    const existingNumbers = new Set(existingCategories.map(({ number }) => number))
    await insertCategories(connection, versionId, body.categories.filter(({ number }) => !existingNumbers.has(number)))
    await connection.query("UPDATE style_guideline_versions SET label=? WHERE id=?", [body.label, versionId])
    const details = await getDetails(connection, versionId)
    if (!details) throw new Error("Updated style version could not be loaded")
    await connection.commit()
    return { details, etag: hashDetails(details) }
  } catch (error) {
    await connection.rollback()
    if (duplicateVersion(error)) return "conflict" as const
    if (blockedVersionUse(error)) return "conflict" as const
    throw error
  } finally { connection.release() }
}

export const setDefaultStyleVersion = async (guidelineId: string, versionId: string) => {
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const guidelines = await connection.query<Array<{ id: string }>>(
      "SELECT id FROM style_guidelines WHERE id=? LIMIT 1 FOR UPDATE", [guidelineId],
    )
    if (!guidelines.length) { await connection.rollback(); return "not-found" as const }
    const versions = await connection.query<Array<{ id: string }>>(
      "SELECT id FROM style_guideline_versions WHERE guideline_id=? AND id=? LIMIT 1", [guidelineId, versionId],
    )
    if (!versions.length) { await connection.rollback(); return "not-found" as const }
    await connection.query(
      `INSERT INTO style_guideline_default_versions (guideline_id, version_id) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE version_id=VALUES(version_id)`, [guidelineId, versionId],
    )
    await connection.commit()
    return "updated" as const
  } catch (error) { await connection.rollback(); throw error } finally { connection.release() }
}

export const deleteStyleVersion = async (guidelineId: string, versionId: string) => {
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const guidelines = await connection.query<Array<{ id: string }>>(
      "SELECT id FROM style_guidelines WHERE id=? LIMIT 1 FOR UPDATE", [guidelineId],
    )
    if (!guidelines.length) { await connection.rollback(); return "not-found" as const }
    const versions = await connection.query<Array<{ id: string }>>(
      "SELECT id FROM style_guideline_versions WHERE guideline_id=? AND id=? LIMIT 1 FOR UPDATE", [guidelineId, versionId],
    )
    if (!versions.length) { await connection.rollback(); return "not-found" as const }
    await connection.query("DELETE FROM style_guideline_versions WHERE id=?", [versionId])
    await connection.commit()
    return "deleted" as const
  } catch (error) {
    await connection.rollback()
    if (blockedVersionUse(error)) return "conflict" as const
    throw error
  } finally { connection.release() }
}

export const attachOriginalStyleSource = async (guidelineId: string, versionId: string, source: StyleVersionWrite, positionalCodes = false) => {
  if (!validateStyleVersionInput(source)) return "invalid" as const
  const normalized = normalizeWrite(source)
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const guidelines = await connection.query<Array<{ id: string }>>("SELECT id FROM style_guidelines WHERE id=? LIMIT 1 FOR UPDATE", [guidelineId])
    const version = guidelines.length ? await getDetails(connection, versionId) : undefined
    const belongs = version && await connection.query<Array<{ found: number | boolean }>>(
      "SELECT EXISTS(SELECT 1 FROM style_guideline_versions WHERE id=? AND guideline_id=?) AS found", [versionId, guidelineId],
    ).then((rows) => rows[0]?.found === true || rows[0]?.found === 1)
    if (!version || !belongs) { await connection.rollback(); return "not-found" as const }
    const existing = await connection.query<Array<{ originalFile: number | boolean }>>(
      "SELECT original_file AS originalFile FROM style_version_sources WHERE version_id=? LIMIT 1 FOR UPDATE", [versionId],
    )
    if (existing[0]?.originalFile === true || existing[0]?.originalFile === 1) { await connection.rollback(); return "conflict" as const }
    const categoryKey = (category: NormalizedCategory) => positionalCodes ? category.name.replace(/\s/gu, "") : String(category.number)
    const styleKey = (style: NormalizedStyle) => positionalCodes ? style.name.replace(/\s/gu, "") : style.code
    const importedByCategory = new Map<string, NormalizedCategory[]>()
    for (const category of normalized.categories) importedByCategory.set(categoryKey(category), [...(importedByCategory.get(categoryKey(category)) ?? []), category])
    const matches = version.categories.some((category) => {
      const sourceCategoryKey = positionalCodes ? category.name.replace(/\s/gu, "") : String(category.number)
      const sourceCategories = importedByCategory.get(sourceCategoryKey) ?? []
      if (sourceCategories.length !== 1) return false
      const sourceCounts = new Map<string, number>()
      for (const style of sourceCategories[0].styles) sourceCounts.set(styleKey(style), (sourceCounts.get(styleKey(style)) ?? 0) + 1)
      return category.styles.some((style) => sourceCounts.get(positionalCodes ? style.name.replace(/\s/gu, "") : style.code) === 1)
    })
    if (!matches) { await connection.rollback(); return "unmatched" as const }
    if (existing.length) {
      await connection.query("UPDATE style_version_sources SET source_json=?, original_file=TRUE, import_source_json=NULL WHERE version_id=?",
        [JSON.stringify(normalized), versionId])
    } else {
      await saveSourceSnapshot(connection, versionId, normalized)
      await connection.query("UPDATE style_version_sources SET original_file=TRUE WHERE version_id=?", [versionId])
    }
    await connection.commit()
    return "uploaded" as const
  } catch (error) { await connection.rollback(); throw error } finally { connection.release() }
}

export const createImportedStyleVersion = async (guidelineId: string, merged: StyleVersionWrite, original: StyleVersionWrite) => {
  if (!validateStyleVersionInput(merged) || !validateStyleVersionInput(original)) return "invalid" as const
  const body = normalizeWrite(merged)
  const source = normalizeWrite(original)
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const guidelines = await connection.query<Array<{ id: string }>>("SELECT id FROM style_guidelines WHERE id=? LIMIT 1 FOR UPDATE", [guidelineId])
    if (!guidelines.length) { await connection.rollback(); return "not-found" as const }
    const versionId = randomUUID()
    await connection.query("INSERT INTO style_guideline_versions (id, guideline_id, label) VALUES (?, ?, ?)", [versionId, guidelineId, body.label])
    await insertCategories(connection, versionId, body.categories)
    await connection.query(
      "INSERT INTO style_version_sources (version_id, source_json, original_file) VALUES (?, ?, TRUE)", [versionId, JSON.stringify(source)],
    )
    await connection.query(
      `INSERT INTO style_guideline_default_versions (guideline_id, version_id) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE version_id=VALUES(version_id)`, [guidelineId, versionId],
    )
    const details = await getDetails(connection, versionId)
    if (!details) throw new Error("Imported style version could not be loaded")
    await connection.commit()
    return { details, etag: hashDetails(details) }
  } catch (error) {
    await connection.rollback()
    if (duplicateVersion(error)) return "conflict" as const
    throw error
  } finally { connection.release() }
}

export const getStyleImportContext = async (guidelineId: string) => {
  const connection = await databasePool().getConnection()
  try {
    const guidelines = await connection.query<Array<{ id: string }>>("SELECT id FROM style_guidelines WHERE id=? LIMIT 1", [guidelineId])
    if (!guidelines.length) return "not-found" as const
    const versions = await connection.query<Array<{ id: string; label: string; originalFile: number | boolean }>>(
      `SELECT v.id, v.label, COALESCE(src.original_file, FALSE) AS originalFile FROM style_guideline_versions v
       LEFT JOIN style_version_sources src ON src.version_id=v.id WHERE v.guideline_id=? ORDER BY v.label DESC, v.id`, [guidelineId],
    )
    const defaultRows = await connection.query<Array<{ versionId: string }>>(
      "SELECT version_id AS versionId FROM style_guideline_default_versions WHERE guideline_id=? LIMIT 1", [guidelineId],
    )
    versions.sort((a, b) => Number(b.id === defaultRows[0]?.versionId) - Number(a.id === defaultRows[0]?.versionId) || b.label.localeCompare(a.label))
    const previousSummary = versions[0]
    if (!previousSummary) return { previous: undefined, source: undefined }
    const previous = await getDetails(connection, previousSummary.id)
    const sourceRows = await connection.query<Array<{ sourceJson: string; importSourceJson: string | null }>>(
      "SELECT source_json AS sourceJson, import_source_json AS importSourceJson FROM style_version_sources WHERE version_id=? LIMIT 1", [previousSummary.id],
    )
    let source: { stored: StyleVersionWrite; imported?: StyleVersionWrite | null } | undefined
    if (sourceRows[0]) {
      try {
        source = { stored: JSON.parse(sourceRows[0].sourceJson) as StyleVersionWrite,
          imported: sourceRows[0].importSourceJson ? JSON.parse(sourceRows[0].importSourceJson) as StyleVersionWrite : null }
      } catch { source = undefined }
    }
    return { previous, previousSummary: { id: previousSummary.id, label: previousSummary.label,
      isDefault: previousSummary.id === defaultRows[0]?.versionId,
      hasOriginalSource: previousSummary.originalFile === true || previousSummary.originalFile === 1 }, source }
  } finally { connection.release() }
}

export const styleVersionLabelInUse = async (guidelineId: string, label: string) => {
  const rows = await databasePool().query<Array<{ found: number | boolean }>>(
    "SELECT EXISTS(SELECT 1 FROM style_guideline_versions WHERE guideline_id=? AND label=?) AS found", [guidelineId, label],
  )
  return rows[0]?.found === true || rows[0]?.found === 1
}
