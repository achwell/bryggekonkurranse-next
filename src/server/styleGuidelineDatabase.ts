import "server-only"

import { randomUUID } from "node:crypto"

import type { BeverageType, StyleGuidelineDetails } from "@/api/generated/types.gen"
import { databasePool, isSessionAccountAuthorized } from "@/server/authDatabase"

type Access = "ok" | "unauthorized" | "forbidden"
const singletonId = "00000000-0000-0000-0000-000000000001"

const authorized = async (actorId: string, write: boolean): Promise<Access> => {
  if (!await isSessionAccountAuthorized(actorId)) return "unauthorized"
  const rows = await databasePool().query<Array<{ id: string; locked: number | boolean; master: number | boolean; admin: number | boolean }>>(
    `SELECT u.id, u.locked,
     EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND r.role='MASTER') AS master,
     EXISTS(SELECT 1 FROM organization_memberships m JOIN organizations o ON o.id=m.organization_id
       WHERE m.user_id=u.id AND m.role='ADMIN' AND o.locked=FALSE) AS admin
     FROM app_users u WHERE u.id=? LIMIT 1`, [actorId],
  )
  const actor = rows[0]
  if (!actor) return "unauthorized"
  const truthy = (value: number | boolean) => value === true || value === 1
  if (truthy(actor.locked)) return "unauthorized"
  // The style guideline catalog is global, so organization administrators must
  // not be able to change it through the Next API routes.
  if (write && !truthy(actor.master)) return "forbidden"
  return "ok"
}

export const getStyleGuidelineAccess = (actorId: string, write = false) => authorized(actorId, write)

const defaultGuidelineId = async (connection: Awaited<ReturnType<ReturnType<typeof databasePool>["getConnection"]>>) => {
  const rows = await connection.query<Array<{ id: string | null }>>(
    "SELECT default_guideline_id AS id FROM style_guideline_settings WHERE id=? LIMIT 1", [singletonId],
  )
  return rows[0]?.id ?? null
}

const summaries = async (connection: Awaited<ReturnType<ReturnType<typeof databasePool>["getConnection"]>>) => {
  const defaultId = await defaultGuidelineId(connection)
  const rows = await connection.query<Array<{ id: string; name: string; beverageType: BeverageType }>>(
    "SELECT id, name, beverage_type AS beverageType FROM style_guidelines ORDER BY name, id",
  )
  return rows.map((row) => ({ ...row, isDefault: row.id === defaultId })).sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
}

export const listStyleGuidelines = async () => {
  const connection = await databasePool().getConnection()
  try { return await summaries(connection) } finally { connection.release() }
}

export const getStyleGuideline = async (guidelineId: string): Promise<StyleGuidelineDetails | undefined> => {
  const connection = await databasePool().getConnection()
  try {
    const rows = await connection.query<Array<{ id: string; name: string; beverageType: BeverageType }>>(
      "SELECT id, name, beverage_type AS beverageType FROM style_guidelines WHERE id=? LIMIT 1", [guidelineId],
    )
    const guideline = rows[0]
    if (!guideline) return undefined
    const defaultId = await defaultGuidelineId(connection)
    const defaults = await connection.query<Array<{ versionId: string }>>(
      "SELECT version_id AS versionId FROM style_guideline_default_versions WHERE guideline_id=? LIMIT 1", [guidelineId],
    )
    const versions = await connection.query<Array<{ id: string; label: string; hasOriginalSource: number | boolean }>>(
      `SELECT v.id, v.label, COALESCE(src.original_file, FALSE) AS hasOriginalSource
       FROM style_guideline_versions v LEFT JOIN style_version_sources src ON src.version_id=v.id
       WHERE v.guideline_id=? ORDER BY v.label DESC, v.id`, [guidelineId],
    )
    const defaultVersion = defaults[0]?.versionId
    const mappedVersions = versions.map((version) => ({ ...version, isDefault: version.id === defaultVersion,
      hasOriginalSource: version.hasOriginalSource === true || version.hasOriginalSource === 1 }))
      .sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
    return { ...guideline, isDefault: guideline.id === defaultId, versions: mappedVersions }
  } finally { connection.release() }
}
export const saveStyleGuideline = async (id: string | undefined, name: string, beverageType: BeverageType | null | undefined) => {
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    let current: Array<{ id: string; name: string; beverageType: BeverageType }>
    if (id) {
      current = await connection.query<Array<{ id: string; name: string; beverageType: BeverageType }>>(
        "SELECT id, name, beverage_type AS beverageType FROM style_guidelines WHERE id=? LIMIT 1 FOR UPDATE", [id],
      )
      if (!current.length) { await connection.rollback(); return "not-found" as const }
      const nextType = beverageType ?? current[0].beverageType
      if ((name !== current[0].name || nextType !== current[0].beverageType)) {
        const used = await connection.query<Array<{ found: number | boolean }>>(
          `SELECT EXISTS(SELECT 1 FROM beer_entries e JOIN style_guideline_versions v ON v.id=e.style_version_id
           WHERE v.guideline_id=?) AS found`, [id],
        )
        if (used[0]?.found === true || used[0]?.found === 1) { await connection.rollback(); return "conflict" as const }
      }
      await connection.query("UPDATE style_guidelines SET name=?, beverage_type=? WHERE id=?", [name, nextType, id])
      current = [{ id, name, beverageType: nextType }]
    } else {
      const newId = randomUUID()
      await connection.query("INSERT INTO style_guidelines (id, name, beverage_type) VALUES (?, ?, ?)", [newId, name, beverageType ?? "BEER"])
      current = [{ id: newId, name, beverageType: beverageType ?? "BEER" }]
    }
    const defaultId = await defaultGuidelineId(connection)
    await connection.commit()
    return { ...current[0], isDefault: current[0].id === defaultId }
  } catch (error) {
    await connection.rollback()
    if ((error as { code?: string }).code === "ER_DUP_ENTRY") return "conflict" as const
    throw error
  } finally { connection.release() }
}

export const setDefaultStyleGuideline = async (id: string) => {
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const rows = await connection.query<Array<{ id: string }>>("SELECT id FROM style_guidelines WHERE id=? LIMIT 1 FOR UPDATE", [id])
    if (!rows.length) { await connection.rollback(); return "not-found" as const }
    await connection.query("UPDATE style_guideline_settings SET default_guideline_id=? WHERE id=?", [id, singletonId])
    await connection.commit()
    return "updated" as const
  } catch (error) { await connection.rollback(); throw error } finally { connection.release() }
}

export const deleteStyleGuideline = async (id: string) => {
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const guidelines = await connection.query<Array<{ id: string }>>(
      "SELECT id FROM style_guidelines WHERE id=? LIMIT 1 FOR UPDATE", [id],
    )
    if (!guidelines.length) { await connection.rollback(); return "not-found" as const }
    await connection.query("DELETE FROM style_guidelines WHERE id=?", [id])
    await connection.commit()
    return "deleted" as const
  } catch (error) {
    await connection.rollback()
    if (["ER_ROW_IS_REFERENCED_2", "ER_NO_REFERENCED_ROW_2"].includes((error as { code?: string }).code ?? "")) return "conflict" as const
    throw error
  } finally { connection.release() }
}
