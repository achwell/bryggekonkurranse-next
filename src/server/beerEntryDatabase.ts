import "server-only"

import { randomUUID } from "node:crypto"

import type { BaseStyleChoice, BeerEntryDetails, BeerEntryWrite, EntryFieldOptions, EntryFieldValue, EntryStyleOption, StyleEntryField } from "@/api/generated/types.gen"
import { databasePool } from "@/server/authDatabase"
import { userMatchesTenant } from "@/server/demoTenantBoundary"
import { normalizePageIndex } from "@/server/listPage"
import type { PagedList } from "@/types"
import { syncCompetitionJudgingSites } from "@/server/competitionDatabase"

type EntryRow = {
  id: string
  name: string
  description: string | null
  styleId: string
  versionId: string
  guidelineName: string
  versionLabel: string
  categoryNumber: number
  categoryName: string
  code: string
  styleName: string
  beverageType: BeerEntryDetails["beverageType"]
  abv: number | null
  ibu: number | null
  ebc: number | null
  brewDate: string | Date | null
  productionDate: string | Date | null
  sweetness: BeerEntryDetails["sweetness"]
  carbonation: BeerEntryDetails["carbonation"]
  disqualificationComment: string | null
  fieldId: string | null
  fieldLabel: string | null
  fieldType: EntryFieldValue["field"]["type"] | null
  fieldRequired: number | boolean | null
  fieldValue: string | null
  baseStyleId: string | null
  baseCategoryNumber: number | null
  baseCode: string | null
  baseName: string | null
  baseVersionLabel: string | null
}

const asDate = (value: string | Date | null) => value instanceof Date
  ? `${String(value.getFullYear()).padStart(4, "0")}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`
  : value
const bool = (value: number | boolean | null) => value === true || value === 1
const hasOnlyLockedOrganizationMemberships = async (connection: Awaited<ReturnType<ReturnType<typeof databasePool>["getConnection"]>>, actorId: string) => {
  const rows = await connection.query<Array<{ master: number | boolean; hasMembership: number | boolean; hasUnlockedMembership: number | boolean }>>(
    `SELECT EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND r.role='MASTER') AS master,
       EXISTS(SELECT 1 FROM organization_memberships m WHERE m.user_id=u.id) AS hasMembership,
       EXISTS(SELECT 1 FROM organization_memberships m JOIN organizations o ON o.id=m.organization_id
              WHERE m.user_id=u.id AND o.locked=FALSE) AS hasUnlockedMembership
     FROM app_users u WHERE u.id=? LIMIT 1`, [actorId],
  )
  return !!rows[0] && !bool(rows[0].master) && bool(rows[0].hasMembership) && !bool(rows[0].hasUnlockedMembership)
}
const validLocalDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/u.test(value)) return false
  const parsed = new Date(`${value}T00:00:00.000Z`)
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}
const validOptionalLocalDate = (value: string | null | undefined) => value == null || validLocalDate(value)
const styleCode = (categoryNumber: number, code: string) => /^[MC]\d+[A-Z]$/u.test(code) ? code : `${categoryNumber}${code}`
type BeerEntryWriteInput = Omit<BeerEntryWrite, "fieldValues"> & { fieldValues?: Record<string, string | null> }
const validDigits = (value: number | null | undefined, integerDigits: number) => value == null ||
  Number.isFinite(value) && Math.abs(value) < 10 ** integerDigits && Number(value.toFixed(3)) === value
const validEntryMeasurements = (body: Pick<BeerEntryWriteInput, "abv" | "ibu" | "ebc">) =>
  validDigits(body.abv, 3) && validDigits(body.ibu, 5) && validDigits(body.ebc, 5) &&
  (body.abv == null || body.abv >= 0 && body.abv <= 100) &&
  (body.ibu == null || body.ibu >= 0) && (body.ebc == null || body.ebc >= 0)

export const createCompetitionBeerEntry = async (actorId: string, competitionId: string, body: BeerEntryWriteInput) => {
  if (!validOptionalLocalDate(body.brewDate) || !validOptionalLocalDate(body.productionDate)) return "invalid" as const
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const actors = await connection.query<Array<{ id: string; locked: number | boolean; isBrewer: number | boolean; isMaster: number | boolean }>>(
      `SELECT u.id, u.locked, EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND r.role='BREWER') AS isBrewer,
         EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND r.role='MASTER') AS isMaster
       FROM app_users u WHERE u.id=? LIMIT 1 FOR UPDATE`, [actorId],
    )
    if (!actors.length) { await connection.rollback(); return "unauthorized" as const }
    if (bool(actors[0].locked)) { await connection.rollback(); return "unauthorized" as const }
    if (await hasOnlyLockedOrganizationMemberships(connection, actorId)) { await connection.rollback(); return "unauthorized" as const }
    if (!bool(actors[0].isBrewer) && !bool(actors[0].isMaster)) { await connection.rollback(); return "forbidden" as const }
    const competitions = await connection.query<Array<{ id: string; organizationId: string | null; status: string; registrationDeadline: string | Date | null }>>(
      `SELECT id, organization_id AS organizationId, status, registration_deadline AS registrationDeadline FROM competitions WHERE id=? LIMIT 1 FOR UPDATE`, [competitionId],
    )
    const competition = competitions[0]
    if (!competition) { await connection.rollback(); return "not-found" as const }
    if (!bool(actors[0].isMaster) && !userMatchesTenant(actorId, competition.organizationId)) { await connection.rollback(); return "not-found" as const }
    if (competition.status !== "REGISTRATION") { await connection.rollback(); return "registration-closed" as const }
    const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Oslo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date())
    if (asDate(competition.registrationDeadline) && today > asDate(competition.registrationDeadline)!) {
      await connection.rollback(); return "deadline-passed" as const
    }
    const stages = await connection.query<Array<{ stage: string; stagePosition: number | null }>>(
      "SELECT stage, stage_position AS stagePosition FROM competition_judging_stages WHERE competition_id=? ORDER BY stage_position", [competitionId],
    )
    const firstStage = stages.find(({ stagePosition }) => stagePosition !== null)?.stage
    if (!firstStage) { await connection.rollback(); return "entries-closed" as const }
    const rounds = await connection.query<Array<{ stage: string }>>(
      "SELECT stage FROM judging_rounds WHERE competition_id=?", [competitionId],
    )
    if (rounds.some(({ stage }) => stage !== firstStage) || (rounds.length > 0 && firstStage !== "PRELIMINARY")) {
      await connection.rollback(); return "entries-closed" as const
    }
    const name = body.name.trim()
    if (!name || name.length > 160 || (body.description?.length ?? 0) > 8000) { await connection.rollback(); return "invalid" as const }
    if (!validEntryMeasurements(body)) { await connection.rollback(); return "invalid" as const }
    const selectedStyles = await connection.query<Array<{
      id: string; versionId: string; guidelineId: string; guidelineName: string; versionLabel: string;
      categoryNumber: number; categoryName: string; code: string; name: string; beverageType: BeerEntryDetails["beverageType"]
    }>>(
      `SELECT s.id, v.id AS versionId, g.id AS guidelineId, g.name AS guidelineName, v.label AS versionLabel,
         c.category_number AS categoryNumber, c.name AS categoryName, s.style_code AS code, s.name, g.beverage_type AS beverageType
       FROM beer_styles s JOIN style_categories c ON c.id=s.category_id JOIN style_guideline_versions v ON v.id=s.version_id
       JOIN style_guidelines g ON g.id=v.guideline_id
       WHERE s.id=? AND EXISTS(SELECT 1 FROM competition_style_versions csv WHERE csv.competition_id=? AND csv.version_id=v.id)
         AND (NOT EXISTS(SELECT 1 FROM competition_style_categories allowed WHERE allowed.competition_id=? AND allowed.version_id=v.id)
           OR EXISTS(SELECT 1 FROM competition_style_categories allowed WHERE allowed.competition_id=? AND allowed.version_id=v.id AND allowed.category_number=c.category_number))
       LIMIT 1`, [body.styleId, competitionId, competitionId, competitionId],
    )
    const style = selectedStyles[0]
    if (!style) { await connection.rollback(); return "invalid-style" as const }
    if (style.beverageType === "BEER") {
      if (body.productionDate || body.sweetness || body.carbonation || body.abv == null || body.ibu == null || body.ebc == null || !body.brewDate) {
        await connection.rollback(); return "invalid" as const
      }
    } else if (body.ibu != null || body.ebc != null || body.brewDate || body.abv == null || !body.productionDate || !body.sweetness || !body.carbonation) {
      await connection.rollback(); return "invalid" as const
    }
    const fields = await connection.query<StyleEntryField[]>(
      "SELECT field_id AS id, label, field_type AS type, is_required AS required FROM style_entry_fields WHERE style_id=? ORDER BY field_order", [style.id],
    )
    const submitted = body.fieldValues ?? {}
    const submittedById = new Map(Object.entries(submitted).map(([id, value]) => [id.toLowerCase(), value]))
    const fieldIds = new Set(fields.map(({ id }) => id.toLowerCase()))
    if (Object.keys(submitted).some((id) => !fieldIds.has(id.toLowerCase()))) { await connection.rollback(); return "invalid" as const }
    const normalizedFields: Array<{ field: StyleEntryField; value: string | null; baseStyleId: string | null; displayValue?: string }> = []
    for (const field of fields) {
      const value = submittedById.get(field.id.toLowerCase())?.trim() || null
      if (field.required && value === null) { await connection.rollback(); return "invalid" as const }
      if (value && value.length > 4000) { await connection.rollback(); return "invalid" as const }
      if (value && field.type === "BASE_STYLE") {
        if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/iu.test(value)) { await connection.rollback(); return "invalid" as const }
        const baseRows = await connection.query<Array<{ id: string; guidelineId: string; categoryNumber: number; code: string; name: string; versionLabel: string }>>(
          `SELECT s.id, g.id AS guidelineId, c.category_number AS categoryNumber, s.style_code AS code, s.name, v.label AS versionLabel
           FROM beer_styles s JOIN style_categories c ON c.id=s.category_id
           JOIN style_guideline_versions v ON v.id=c.version_id JOIN style_guidelines g ON g.id=v.guideline_id
           WHERE s.id=? AND g.id=? LIMIT 1`, [value.toLowerCase(), style.guidelineId],
        )
        if (!baseRows.length) { await connection.rollback(); return "invalid" as const }
        const base = baseRows[0]
        normalizedFields.push({
          field,
          value: null,
          baseStyleId: base.id,
          displayValue: `${styleCode(base.categoryNumber, base.code)} · ${base.name} (${base.versionLabel})`,
        })
      } else normalizedFields.push({ field, value, baseStyleId: null })
    }
    const conflict = await connection.query<Array<{ found: number | boolean }>>(
      `SELECT EXISTS(
         SELECT 1 FROM judging_assignments a JOIN judging_rounds r ON r.id=a.round_id
         JOIN beer_entries assigned ON assigned.id=a.entry_id
         JOIN beer_styles assigned_style ON assigned_style.id=assigned.style_id
         JOIN style_categories assigned_category ON assigned_category.id=assigned_style.category_id
         WHERE a.judge_id=? AND assigned.competition_id=? AND (
           (r.stage<>'OVERALL_FINAL' AND assigned.style_version_id=? AND assigned_category.category_number=?) OR
           (r.stage='OVERALL_FINAL' AND EXISTS(
             SELECT 1 FROM judging_round_entries re JOIN beer_entries round_entry ON round_entry.id=re.entry_id
             JOIN beer_styles round_style ON round_style.id=round_entry.style_id
             JOIN style_categories round_category ON round_category.id=round_style.category_id
             WHERE re.round_id=r.id AND round_entry.style_version_id=? AND round_category.category_number=?
           ))
         )
       ) AS found`, [actorId, competitionId, style.versionId, style.categoryNumber, style.versionId, style.categoryNumber],
    )
    if (bool(conflict[0]?.found)) { await connection.rollback(); return "judge-conflict" as const }
    const id = randomUUID()
    await connection.query(
      `INSERT INTO beer_entries (id, competition_id, brewer_id, name, description, style_id, style_version_id, abv, ibu, ebc,
         brew_date, production_date, sweetness, carbonation)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, competitionId, actorId, name, body.description?.trim() || null, style.id, style.versionId,
        body.abv ?? null, body.ibu ?? null, body.ebc ?? null, body.brewDate ?? null, body.productionDate ?? null,
        body.sweetness ?? null, body.carbonation ?? null],
    )
    for (const item of normalizedFields) {
      await connection.query(
        "INSERT INTO beer_entry_field_values (entry_id, style_id, field_id, field_value, base_style_id) VALUES (?, ?, ?, ?, ?)",
        [id, style.id, item.field.id, item.value, item.baseStyleId],
      )
    }
    await connection.query(
      `INSERT INTO judging_sites (id, competition_id, version_id, category_number, name)
       SELECT UUID(), e.competition_id, e.style_version_id, c.category_number, c.name
       FROM beer_entries e JOIN beer_styles s ON s.id=e.style_id JOIN style_categories c ON c.id=s.category_id
       LEFT JOIN judging_sites site ON site.competition_id=e.competition_id AND site.version_id=e.style_version_id AND site.category_number=c.category_number
       WHERE e.id=? AND site.id IS NULL`, [id],
    )
    await connection.commit()
    return {
      id,
      name,
      description: body.description?.trim() || null,
      style: {
        styleId: style.id, versionId: style.versionId, guidelineName: style.guidelineName, versionLabel: style.versionLabel,
        categoryNumber: style.categoryNumber, categoryName: style.categoryName, code: style.code, name: style.name,
      },
      beverageType: style.beverageType,
      abv: body.abv ?? null,
      ibu: body.ibu ?? null,
      ebc: body.ebc ?? null,
      brewDate: body.brewDate ?? null,
      productionDate: body.productionDate ?? null,
      sweetness: body.sweetness ?? null,
      carbonation: body.carbonation ?? null,
      customFields: normalizedFields.filter(({ value, baseStyleId }) => value !== null || baseStyleId !== null).map(({ field, value, baseStyleId, displayValue }) => ({
        field,
        value: baseStyleId ?? value,
        displayValue,
      })),
      disqualificationComment: null,
    } satisfies BeerEntryDetails
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

export const deleteCompetitionBeerEntry = async (actorId: string, competitionId: string, entryId: string) => {
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const actors = await connection.query<Array<{ id: string; locked: number | boolean; isBrewer: number | boolean; isMaster: number | boolean }>>(
      `SELECT u.id, u.locked, EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND r.role='BREWER') AS isBrewer,
         EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND r.role='MASTER') AS isMaster
       FROM app_users u WHERE u.id=? LIMIT 1 FOR UPDATE`, [actorId],
    )
    if (!actors.length) { await connection.rollback(); return "unauthorized" as const }
    if (bool(actors[0].locked)) { await connection.rollback(); return "unauthorized" as const }
    if (await hasOnlyLockedOrganizationMemberships(connection, actorId)) { await connection.rollback(); return "unauthorized" as const }
    if (!bool(actors[0].isBrewer) && !bool(actors[0].isMaster)) { await connection.rollback(); return "forbidden" as const }
    const competitions = await connection.query<Array<{ organizationId: string | null; status: string; registrationDeadline: string | Date | null }>>(
      "SELECT organization_id AS organizationId, status, registration_deadline AS registrationDeadline FROM competitions WHERE id=? LIMIT 1 FOR UPDATE", [competitionId],
    )
    const competition = competitions[0]
    if (!competition) { await connection.rollback(); return "not-found" as const }
    if (!bool(actors[0].isMaster) && !userMatchesTenant(actorId, competition.organizationId)) { await connection.rollback(); return "not-found" as const }
    if (competition.status !== "REGISTRATION") { await connection.rollback(); return "registration-closed" as const }
    const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Oslo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date())
    if (asDate(competition.registrationDeadline) && today > asDate(competition.registrationDeadline)!) {
      await connection.rollback(); return "deadline-passed" as const
    }
    const entries = await connection.query<Array<{ id: string }>>(
      "SELECT id FROM beer_entries WHERE id=? AND competition_id=? AND brewer_id=? LIMIT 1 FOR UPDATE",
      [entryId, competitionId, actorId],
    )
    if (entries.length === 0) { await connection.rollback(); return "not-found" as const }
    await connection.query("DELETE FROM beer_entries WHERE id=?", [entryId])
    await syncCompetitionJudgingSites(connection, competitionId)
    await connection.commit()
    return "deleted" as const
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

export const updateCompetitionBeerEntry = async (actorId: string, competitionId: string, entryId: string, body: BeerEntryWriteInput) => {
  // Spring binds styleId as a UUID, so case does not imply a style change.
  if (!validOptionalLocalDate(body.brewDate) || !validOptionalLocalDate(body.productionDate)) return "invalid" as const
  const requestedStyleId = body.styleId.toLowerCase()
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const actors = await connection.query<Array<{ locked: number | boolean; isBrewer: number | boolean; isMaster: number | boolean }>>(
      `SELECT u.locked, EXISTS(SELECT 1 FROM user_roles WHERE user_id=u.id AND role='BREWER') AS isBrewer,
         EXISTS(SELECT 1 FROM user_roles WHERE user_id=u.id AND role='MASTER') AS isMaster FROM app_users u WHERE u.id=? LIMIT 1 FOR UPDATE`, [actorId],
    )
    if (!actors.length) { await connection.rollback(); return "unauthorized" as const }
    if (bool(actors[0].locked)) { await connection.rollback(); return "unauthorized" as const }
    if (await hasOnlyLockedOrganizationMemberships(connection, actorId)) { await connection.rollback(); return "unauthorized" as const }
    if (!bool(actors[0].isBrewer) && !bool(actors[0].isMaster)) { await connection.rollback(); return "forbidden" as const }
    const competitions = await connection.query<Array<{ organizationId: string | null; status: string; registrationDeadline: string | Date | null }>>(
      "SELECT organization_id AS organizationId, status, registration_deadline AS registrationDeadline FROM competitions WHERE id=? LIMIT 1 FOR UPDATE", [competitionId],
    )
    const competition = competitions[0]
    if (!competition) { await connection.rollback(); return "not-found" as const }
    if (!bool(actors[0].isMaster) && !userMatchesTenant(actorId, competition.organizationId)) { await connection.rollback(); return "not-found" as const }
    const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Oslo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date())
    if (competition.status !== "REGISTRATION" || (asDate(competition.registrationDeadline) && today > asDate(competition.registrationDeadline)!)) {
      await connection.rollback(); return "registration-closed" as const
    }
    const entries = await connection.query<Array<{
      styleId: string; versionId: string; categoryNumber: number; fieldValueCount: number | bigint
      abv: number | null; ibu: number | null; ebc: number | null; brewDate: string | Date | null
      productionDate: string | Date | null; sweetness: BeerEntryDetails["sweetness"]; carbonation: BeerEntryDetails["carbonation"]
    }>>(
      `SELECT e.style_id AS styleId, e.style_version_id AS versionId, c.category_number AS categoryNumber,
         (SELECT COUNT(*) FROM beer_entry_field_values fv WHERE fv.entry_id=e.id) AS fieldValueCount,
         e.abv, e.ibu, e.ebc, e.brew_date AS brewDate, e.production_date AS productionDate, e.sweetness, e.carbonation
       FROM beer_entries e JOIN beer_styles s ON s.id=e.style_id JOIN style_categories c ON c.id=s.category_id
       WHERE e.id=? AND e.competition_id=? AND e.brewer_id=? LIMIT 1 FOR UPDATE`, [entryId, competitionId, actorId],
    )
    const entry = entries[0]
    if (!entry) { await connection.rollback(); return "not-found" as const }
    if (!body.name.trim() || body.name.length > 160 || (body.description?.length ?? 0) > 8000) { await connection.rollback(); return "invalid" as const }
    const styles = await connection.query<Array<{ id: string; versionId: string; beverageType: BeerEntryDetails["beverageType"]; categoryNumber: number }>>(
      `SELECT s.id, v.id AS versionId, g.beverage_type AS beverageType, c.category_number AS categoryNumber
       FROM beer_styles s JOIN style_categories c ON c.id=s.category_id JOIN style_guideline_versions v ON v.id=s.version_id
       JOIN style_guidelines g ON g.id=v.guideline_id WHERE s.id=? AND EXISTS(SELECT 1 FROM competition_style_versions x WHERE x.competition_id=? AND x.version_id=v.id)
       AND (NOT EXISTS(SELECT 1 FROM competition_style_categories x WHERE x.competition_id=? AND x.version_id=v.id)
         OR EXISTS(SELECT 1 FROM competition_style_categories x WHERE x.competition_id=? AND x.version_id=v.id AND x.category_number=c.category_number)) LIMIT 1`,
      [requestedStyleId, competitionId, competitionId, competitionId],
    )
    const style = styles[0]
    if (!style) { await connection.rollback(); return "invalid-style" as const }
    const changedStyle = style.id !== entry.styleId
    if (changedStyle) {
      const scheduled = await connection.query<Array<{ found: number | boolean }>>(
        "SELECT EXISTS(SELECT 1 FROM judging_round_entries WHERE entry_id=?) AS found", [entryId],
      )
      const rounds = await connection.query<Array<{ stage: string }>>("SELECT stage FROM judging_rounds WHERE competition_id=?", [competitionId])
      const stages = await connection.query<Array<{ stage: string; stagePosition: number | null }>>(
        "SELECT stage, stage_position AS stagePosition FROM competition_judging_stages WHERE competition_id=? ORDER BY stage_position", [competitionId],
      )
      const firstStage = stages.find(({ stagePosition }) => stagePosition !== null)?.stage
      if (bool(scheduled[0]?.found) || (rounds.length > 0 && firstStage !== "PRELIMINARY")) {
        await connection.rollback(); return "style-locked" as const
      }
      if (style.versionId !== entry.versionId || style.categoryNumber !== entry.categoryNumber) {
        const conflict = await connection.query<Array<{ found: number | boolean }>>(
          `SELECT EXISTS(
             SELECT 1 FROM judging_assignments a JOIN judging_rounds r ON r.id=a.round_id
             JOIN beer_entries assigned ON assigned.id=a.entry_id
             JOIN beer_styles assigned_style ON assigned_style.id=assigned.style_id
             JOIN style_categories assigned_category ON assigned_category.id=assigned_style.category_id
             WHERE a.judge_id=? AND assigned.competition_id=? AND (
               (r.stage<>'OVERALL_FINAL' AND assigned.style_version_id=? AND assigned_category.category_number=?) OR
               (r.stage='OVERALL_FINAL' AND EXISTS(
                 SELECT 1 FROM judging_round_entries re JOIN beer_entries round_entry ON round_entry.id=re.entry_id
                 JOIN beer_styles round_style ON round_style.id=round_entry.style_id
                 JOIN style_categories round_category ON round_category.id=round_style.category_id
                 WHERE re.round_id=r.id AND round_entry.style_version_id=? AND round_category.category_number=?
               ))
             )
           ) AS found`, [actorId, competitionId, style.versionId, style.categoryNumber, style.versionId, style.categoryNumber],
        )
        if (bool(conflict[0]?.found)) { await connection.rollback(); return "judge-conflict" as const }
      }
    }
    const submitted = body.fieldValues ?? {}
    const submittedById = new Map(Object.entries(submitted).map(([id, value]) => [id.toLowerCase(), value]))
    const measurementsSupplied = body.abv != null || body.ibu != null || body.ebc != null || body.brewDate != null ||
      body.productionDate != null || body.sweetness != null || body.carbonation != null
    const measurements = changedStyle || measurementsSupplied ? body : entry
    if (!validEntryMeasurements(measurements)) { await connection.rollback(); return "invalid" as const }
    if ((changedStyle || measurementsSupplied) && (style.beverageType === "BEER"
      ? (measurements.abv == null || measurements.ibu == null || measurements.ebc == null || !measurements.brewDate || measurements.productionDate || measurements.sweetness || measurements.carbonation)
      : (measurements.abv == null || !measurements.productionDate || !measurements.sweetness || !measurements.carbonation || measurements.ibu != null || measurements.ebc != null || measurements.brewDate))) {
      await connection.rollback(); return "invalid" as const
    }
    const replaceFields = changedStyle || Object.keys(submitted).length > 0 || Number(entry.fieldValueCount) === 0
    const fieldValues: Array<{ id: string; value: string | null; baseId: string | null }> = []
    if (replaceFields) {
      const fields = await connection.query<StyleEntryField[]>("SELECT field_id AS id, label, field_type AS type, is_required AS required FROM style_entry_fields WHERE style_id=? ORDER BY field_order", [style.id])
      if (Object.keys(submitted).some((id) => !fields.some((field) => field.id.toLowerCase() === id.toLowerCase()))) { await connection.rollback(); return "invalid" as const }
      for (const field of fields) {
        const value = submittedById.get(field.id.toLowerCase())?.trim() || null
        if ((field.required && !value) || (value && value.length > 4000)) { await connection.rollback(); return "invalid" as const }
        let baseId: string | null = null
        if (value && field.type === "BASE_STYLE") {
          const base = await connection.query<Array<{ id: string }>>(
            `SELECT s.id FROM beer_styles s JOIN style_categories c ON c.id=s.category_id JOIN style_guideline_versions v ON v.id=c.version_id
             JOIN style_guidelines g ON g.id=v.guideline_id WHERE s.id=? AND g.id=(SELECT v2.guideline_id FROM beer_styles s2 JOIN style_guideline_versions v2 ON v2.id=s2.version_id WHERE s2.id=?) LIMIT 1`, [value.toLowerCase(), style.id],
          )
          if (!base.length) { await connection.rollback(); return "invalid" as const }
          baseId = base[0].id
        }
        fieldValues.push({ id: field.id, value: baseId ? null : value, baseId })
      }
    }
    await connection.query(
      `UPDATE beer_entries SET name=?, description=?, style_id=?, style_version_id=?, abv=?, ibu=?, ebc=?, brew_date=?, production_date=?, sweetness=?, carbonation=? WHERE id=?`,
      [body.name.trim(), body.description?.trim() || null, style.id, style.versionId, measurements.abv, measurements.ibu, measurements.ebc,
        measurements.brewDate, measurements.productionDate, measurements.sweetness, measurements.carbonation, entryId],
    )
    if (replaceFields) {
      await connection.query("DELETE FROM beer_entry_field_values WHERE entry_id=?", [entryId])
      for (const field of fieldValues) await connection.query(
        "INSERT INTO beer_entry_field_values (entry_id, style_id, field_id, field_value, base_style_id) VALUES (?, ?, ?, ?, ?)", [entryId, style.id, field.id, field.value, field.baseId],
      )
    }
    await syncCompetitionJudgingSites(connection, competitionId)
    await connection.commit()
    const refreshed = await listMyCompetitionEntriesPage(actorId, competitionId, { page: 0, size: 1000, search: "", sort: "name", direction: "asc" })
    return typeof refreshed === "string" ? "not-found" as const : refreshed.items.find(({ id }) => id === entryId) ?? "not-found" as const
  } catch (error) {
    await connection.rollback()
    throw error
  } finally { connection.release() }
}

export const listMyCompetitionEntriesPage = async (actorId: string, competitionId: string, options: {
  page: number
  size: number
  search: string
  sort: string
  direction: string
}) => {
  const page = normalizePageIndex(options.page)
  const connection = await databasePool().getConnection()
  try {
    const actors = await connection.query<Array<{ id: string; locked: number | boolean; isBrewer: number | boolean; isMaster: number | boolean }>>(
      `SELECT u.id, u.locked, EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND r.role='BREWER') AS isBrewer,
         EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND r.role='MASTER') AS isMaster
       FROM app_users u WHERE u.id=? LIMIT 1`, [actorId],
    )
    if (actors.length === 0) return "unauthorized" as const
    if (bool(actors[0].locked)) return "unauthorized" as const
    if (await hasOnlyLockedOrganizationMemberships(connection, actorId)) return "unauthorized" as const
    if (!bool(actors[0].isBrewer) && !bool(actors[0].isMaster)) return "forbidden" as const
    const competitions = await connection.query<Array<{ id: string; organizationId: string | null }>>(
      "SELECT id, organization_id AS organizationId FROM competitions WHERE id=? LIMIT 1", [competitionId],
    )
    if (competitions.length === 0 || (!bool(actors[0].isMaster) && !userMatchesTenant(actorId, competitions[0].organizationId))) return "not-found" as const

    const where = "competition_id=? AND brewer_id=? AND LOWER(name) LIKE LOWER(?)"
    const values = [competitionId, actorId, `%${options.search.trim()}%`]
    const counts = await connection.query<Array<{ total: number | bigint }>>(
      `SELECT COUNT(*) AS total FROM beer_entries WHERE ${where}`, values,
    )
    const totalItems = Number(counts[0]?.total ?? 0)
    const sortColumn = options.sort === "style" ? "s.name" : "e.name"
    const direction = options.direction.toLowerCase() === "desc" ? "DESC" : "ASC"
    const rows = await connection.query<Array<{ id: string }>>(
      `SELECT e.id FROM beer_entries e JOIN beer_styles s ON s.id=e.style_id
       WHERE e.competition_id=? AND e.brewer_id=? AND LOWER(e.name) LIKE LOWER(?)
       ORDER BY ${sortColumn} ${direction}, e.id ASC LIMIT ? OFFSET ?`,
      [...values, options.size, page * options.size],
    )
    const ids = rows.map(({ id }) => id)
    if (ids.length === 0) return { items: [], page, size: options.size, totalItems, totalPages: Math.ceil(totalItems / options.size) } satisfies PagedList<BeerEntryDetails>
    const placeholders = ids.map(() => "?").join(",")
    const entries = await connection.query<EntryRow[]>(
      `SELECT e.id, e.name, e.description, e.style_id AS styleId, e.style_version_id AS versionId,
         g.name AS guidelineName, v.label AS versionLabel, c.category_number AS categoryNumber,
         c.name AS categoryName, s.style_code AS code, s.name AS styleName, g.beverage_type AS beverageType,
         e.abv, e.ibu, e.ebc, e.brew_date AS brewDate, e.production_date AS productionDate,
         e.sweetness, e.carbonation, e.disqualification_comment AS disqualificationComment,
         f.field_id AS fieldId, f.label AS fieldLabel, f.field_type AS fieldType, f.is_required AS fieldRequired,
         fv.field_value AS fieldValue, fv.base_style_id AS baseStyleId,
         bc.category_number AS baseCategoryNumber, bs.style_code AS baseCode, bs.name AS baseName, bv.label AS baseVersionLabel
       FROM beer_entries e
       JOIN beer_styles s ON s.id=e.style_id
       JOIN style_categories c ON c.id=s.category_id
       JOIN style_guideline_versions v ON v.id=e.style_version_id
       JOIN style_guidelines g ON g.id=v.guideline_id
       LEFT JOIN style_entry_fields f ON f.style_id=s.id
       LEFT JOIN beer_entry_field_values fv ON fv.entry_id=e.id AND fv.style_id=s.id AND fv.field_id=f.field_id
       LEFT JOIN beer_styles bs ON bs.id=fv.base_style_id
       LEFT JOIN style_categories bc ON bc.id=bs.category_id
       LEFT JOIN style_guideline_versions bv ON bv.id=bc.version_id
       WHERE e.id IN (${placeholders})
       ORDER BY FIELD(e.id, ${placeholders}), f.field_order`, [...ids, ...ids],
    )
    const byId = new Map<string, BeerEntryDetails>()
    for (const row of entries) {
      let item = byId.get(row.id)
      if (!item) {
        item = {
          id: row.id,
          name: row.name,
          description: row.description,
          style: {
            styleId: row.styleId,
            versionId: row.versionId,
            guidelineName: row.guidelineName,
            versionLabel: row.versionLabel,
            categoryNumber: row.categoryNumber,
            categoryName: row.categoryName,
            code: row.code,
            name: row.styleName,
          },
          beverageType: row.beverageType,
          abv: row.abv,
          ibu: row.ibu,
          ebc: row.ebc,
          brewDate: asDate(row.brewDate),
          productionDate: asDate(row.productionDate),
          sweetness: row.sweetness,
          carbonation: row.carbonation,
          customFields: [],
          disqualificationComment: row.disqualificationComment,
        }
        byId.set(row.id, item)
      }
      if (row.fieldId && row.fieldLabel && row.fieldType && (row.fieldValue !== null || row.baseStyleId)) {
        item.customFields.push({
          field: { id: row.fieldId, label: row.fieldLabel, type: row.fieldType, required: bool(row.fieldRequired) },
          value: row.baseStyleId ?? row.fieldValue,
          displayValue: row.baseStyleId && row.baseCategoryNumber !== null && row.baseCode && row.baseName && row.baseVersionLabel
            ? `${styleCode(row.baseCategoryNumber, row.baseCode)} · ${row.baseName} (${row.baseVersionLabel})`
            : undefined,
        })
      }
    }
    return {
      items: ids.map((id) => byId.get(id)).filter((item): item is BeerEntryDetails => item !== undefined),
      page,
      size: options.size,
      totalItems,
      totalPages: Math.ceil(totalItems / options.size),
    } satisfies PagedList<BeerEntryDetails>
  } finally {
    connection.release()
  }
}

export const listCompetitionEntryStyles = async (actorId: string, competitionId: string) => {
  const connection = await databasePool().getConnection()
  try {
    const actors = await connection.query<Array<{ id: string; locked: number | boolean; isBrewer: number | boolean; isMaster: number | boolean }>>(
      `SELECT u.id, u.locked, EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND r.role='BREWER') AS isBrewer,
         EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND r.role='MASTER') AS isMaster
       FROM app_users u WHERE u.id=? LIMIT 1`, [actorId],
    )
    if (actors.length === 0) return "unauthorized" as const
    if (bool(actors[0].locked)) return "unauthorized" as const
    if (await hasOnlyLockedOrganizationMemberships(connection, actorId)) return "unauthorized" as const
    if (!bool(actors[0].isBrewer) && !bool(actors[0].isMaster)) return "forbidden" as const
    const competitions = await connection.query<Array<{ id: string; organizationId: string | null }>>(
      "SELECT id, organization_id AS organizationId FROM competitions WHERE id=? LIMIT 1", [competitionId],
    )
    if (competitions.length === 0 || (!bool(actors[0].isMaster) && !userMatchesTenant(actorId, competitions[0].organizationId))) return "not-found" as const
    const defaults = await connection.query<Array<{ guidelineId: string | null }>>(
      "SELECT default_guideline_id AS guidelineId FROM style_guideline_settings WHERE id='00000000-0000-0000-0000-000000000001' LIMIT 1",
    )
    const rows = await connection.query<EntryStyleOption[]>(
      `SELECT s.id AS styleId, v.id AS versionId, g.name AS guidelineName, v.label AS versionLabel,
         c.category_number AS categoryNumber, c.name AS categoryName, s.style_code AS code, s.name,
         g.beverage_type AS beverageType, s.abv_min AS abvMin, s.abv_max AS abvMax,
         s.ibu_min AS ibuMin, s.ibu_max AS ibuMax, s.ebc_min AS ebcMin, s.ebc_max AS ebcMax
       FROM beer_styles s JOIN style_categories c ON c.id=s.category_id
       JOIN style_guideline_versions v ON v.id=s.version_id JOIN style_guidelines g ON g.id=v.guideline_id
       JOIN competition_style_versions csv ON csv.version_id=v.id AND csv.competition_id=?
       WHERE NOT EXISTS (
         SELECT 1 FROM competition_style_categories allowed
         WHERE allowed.competition_id=? AND allowed.version_id=v.id
       ) OR EXISTS (
         SELECT 1 FROM competition_style_categories allowed
         WHERE allowed.competition_id=? AND allowed.version_id=v.id AND allowed.category_number=c.category_number
       )
       ORDER BY CASE WHEN g.id=? THEN 0 ELSE 1 END, g.name, c.category_number, s.style_code`,
      [competitionId, competitionId, competitionId, defaults[0]?.guidelineId ?? null],
    )
    return rows
  } finally {
    connection.release()
  }
}

export const getCompetitionEntryFieldOptions = async (
  actorId: string,
  competitionId: string,
  styleId: string,
  entryId?: string,
) => {
  const connection = await databasePool().getConnection()
  try {
    const actors = await connection.query<Array<{ id: string; locked: number | boolean; isBrewer: number | boolean; isMaster: number | boolean }>>(
      `SELECT u.id, u.locked, EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND r.role='BREWER') AS isBrewer,
         EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND r.role='MASTER') AS isMaster
       FROM app_users u WHERE u.id=? LIMIT 1`, [actorId],
    )
    if (actors.length === 0) return "unauthorized" as const
    if (bool(actors[0].locked)) return "unauthorized" as const
    if (await hasOnlyLockedOrganizationMemberships(connection, actorId)) return "unauthorized" as const
    if (!bool(actors[0].isBrewer) && !bool(actors[0].isMaster)) return "forbidden" as const
    const competitions = await connection.query<Array<{ id: string; organizationId: string | null }>>(
      "SELECT id, organization_id AS organizationId FROM competitions WHERE id=? LIMIT 1", [competitionId],
    )
    if (competitions.length === 0 || (!bool(actors[0].isMaster) && !userMatchesTenant(actorId, competitions[0].organizationId))) return "not-found" as const
    let existingStyleId: string | undefined
    if (entryId) {
      const ownEntry = await connection.query<Array<{ styleId: string }>>(
        "SELECT style_id AS styleId FROM beer_entries WHERE id=? AND competition_id=? AND brewer_id=? LIMIT 1",
        [entryId, competitionId, actorId],
      )
      if (ownEntry.length === 0) return "not-found" as const
      existingStyleId = ownEntry[0].styleId
    }
    const styles = await connection.query<Array<{ id: string; versionId: string }>>(
      `SELECT s.id, s.version_id AS versionId FROM beer_styles s
       WHERE s.id=? AND (
         ?=TRUE OR (
           EXISTS(SELECT 1 FROM competition_style_versions csv WHERE csv.competition_id=? AND csv.version_id=s.version_id)
           AND (NOT EXISTS(SELECT 1 FROM competition_style_categories allowed WHERE allowed.competition_id=? AND allowed.version_id=s.version_id)
             OR EXISTS(SELECT 1 FROM competition_style_categories allowed WHERE allowed.competition_id=? AND allowed.version_id=s.version_id
               AND allowed.category_number=(SELECT c.category_number FROM style_categories c WHERE c.id=s.category_id)))
         )
       ) LIMIT 1`,
      [styleId, existingStyleId === styleId ? 1 : 0, competitionId, competitionId, competitionId],
    )
    if (styles.length === 0) return "invalid-style" as const
    const fields = await connection.query<StyleEntryField[]>(
      `SELECT field_id AS id, label, field_type AS type, is_required AS required
       FROM style_entry_fields WHERE style_id=? ORDER BY field_order`, [styleId],
    )
    let baseStyles: BaseStyleChoice[] = []
    if (fields.some(({ type }) => type === "BASE_STYLE")) {
      baseStyles = await connection.query<BaseStyleChoice[]>(
        `SELECT s.id, c.category_number AS categoryNumber, s.style_code AS code, s.name, v.label AS versionLabel
         FROM beer_styles s JOIN style_categories c ON c.id=s.category_id
         JOIN style_guideline_versions v ON v.id=c.version_id
         WHERE v.guideline_id=(SELECT v0.guideline_id FROM style_guideline_versions v0 WHERE v0.id=?)
         ORDER BY v.label DESC, c.category_number, s.style_code`, [styles[0].versionId],
      )
    }
    return { fields, baseStyles } satisfies EntryFieldOptions
  } finally {
    connection.release()
  }
}
