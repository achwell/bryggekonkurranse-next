import "server-only"

import { databasePool } from "@/server/authDatabase"
import { userMatchesTenant } from "@/server/demoTenantBoundary"
import type { CompetitionOrganizers } from "@/api/generated/types.gen"

type CompetitionAccess = {
  id: string
  organizationId: string | null
  organizerId: string | null
  status: string
  organizationLocked: number | boolean | null
}

const isTrue = (value: number | boolean | null | undefined) => value === true || value === 1
const compareUuid = (first: string, second: string) => {
  const asJavaUuidOrder = (value: string) => {
    const hex = value.replaceAll("-", "").toLowerCase()
    const firstNibble = Number.parseInt(hex[0], 16) ^ 8
    const secondNibble = Number.parseInt(hex[16], 16) ^ 8
    return `${firstNibble.toString(16)}${hex.slice(1, 16)}${secondNibble.toString(16)}${hex.slice(17)}`
  }
  const left = asJavaUuidOrder(first)
  const right = asJavaUuidOrder(second)
  return left < right ? -1 : left > right ? 1 : 0
}

const authorizeCompetition = async (competitionId: string, actorId: string) => {
  const pool = databasePool()
  const actors = await pool.query<Array<{ locked: number | boolean; master: number | boolean; hasMembership: number | boolean; hasUnlockedMembership: number | boolean }>>(
    `SELECT u.locked, EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND r.role='MASTER') AS master,
       EXISTS(SELECT 1 FROM organization_memberships m WHERE m.user_id=u.id) AS hasMembership,
       EXISTS(SELECT 1 FROM organization_memberships m JOIN organizations o ON o.id=m.organization_id
              WHERE m.user_id=u.id AND o.locked=FALSE) AS hasUnlockedMembership
     FROM app_users u WHERE u.id=? LIMIT 1`, [actorId],
  )
  const actor = actors[0]
  if (!actor || isTrue(actor.locked) || (!isTrue(actor.master) && isTrue(actor.hasMembership) && !isTrue(actor.hasUnlockedMembership))) {
    return { type: "unauthorized" as const }
  }
  const rows = await pool.query<CompetitionAccess[]>(
    `SELECT c.id, c.organization_id AS organizationId, c.organizer_id AS organizerId, c.status,
       o.locked AS organizationLocked
     FROM competitions c LEFT JOIN organizations o ON o.id=c.organization_id WHERE c.id=? LIMIT 1`,
    [competitionId],
  )
  const competition = rows[0]
  if (!competition || !competition.organizationId) return { type: "not-found" as const }
  const master = isTrue(actor.master)
  if (!master && isTrue(competition.organizationLocked)) return { type: "not-found" as const }
  if (!master && !userMatchesTenant(actorId, competition.organizationId)) return { type: "not-found" as const }
  if (!master) {
    const membership = await pool.query<Array<{ id: string }>>(
      `SELECT user_id AS id FROM organization_memberships
       WHERE user_id=? AND organization_id=? AND role IN ('ADMIN','ORGANIZER') LIMIT 1`,
      [actorId, competition.organizationId],
    )
    if (membership.length === 0) return { type: "forbidden" as const }
  }
  return { type: "authorized" as const, competition, master }
}

export const getCompetitionOrganizers = async (competitionId: string, actorId: string): Promise<CompetitionOrganizers | "not-found" | "forbidden" | "unauthorized"> => {
  const access = await authorizeCompetition(competitionId, actorId)
  if (access.type !== "authorized") return access.type
  const { competition } = access
  const rows = await databasePool().query<Array<{ id: string; name: string; active: number | boolean }>>(
    `SELECT u.id, u.display_name AS name, (om.user_id IS NOT NULL) AS active
     FROM app_users u
     LEFT JOIN organization_memberships om ON om.user_id=u.id AND om.organization_id=? AND om.role='ORGANIZER'
     LEFT JOIN competition_organizers co ON co.user_id=u.id AND co.competition_id=?
     WHERE (om.user_id IS NOT NULL OR co.user_id IS NOT NULL) AND (u.id<>? OR ? IS NULL)
     ORDER BY u.display_name, u.id`,
    [competition.organizationId, competition.id, competition.organizerId, competition.organizerId],
  )
  const selected = await databasePool().query<Array<{ userId: string }>>(
    "SELECT user_id AS userId FROM competition_organizers WHERE competition_id=? ORDER BY user_id", [competition.id],
  )
  return {
    candidates: rows.sort((first, second) => first.name < second.name ? -1 : first.name > second.name ? 1 : compareUuid(first.id, second.id))
      .map(({ id, name, active }) => ({ id, name, active: isTrue(active) })),
    selectedIds: selected.map(({ userId }) => userId).sort(compareUuid),
  }
}

export const replaceCompetitionOrganizers = async (
  competitionId: string,
  actorId: string,
  organizerIds: string[],
): Promise<"updated" | "not-found" | "forbidden" | "unauthorized" | "read-only" | "invalid"> => {
  const pool = databasePool()
  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    const actors = await connection.query<Array<{ locked: number | boolean; master: number | boolean; hasMembership: number | boolean; hasUnlockedMembership: number | boolean }>>(
      `SELECT u.locked, EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND r.role='MASTER') AS master,
         EXISTS(SELECT 1 FROM organization_memberships m WHERE m.user_id=u.id) AS hasMembership,
         EXISTS(SELECT 1 FROM organization_memberships m JOIN organizations o ON o.id=m.organization_id
                WHERE m.user_id=u.id AND o.locked=FALSE) AS hasUnlockedMembership
       FROM app_users u WHERE u.id=? LIMIT 1 FOR UPDATE`, [actorId],
    )
    const actor = actors[0]
    if (!actor || isTrue(actor.locked) || (!isTrue(actor.master) && isTrue(actor.hasMembership) && !isTrue(actor.hasUnlockedMembership))) {
      await connection.rollback(); return "unauthorized"
    }
    const rows = await connection.query<CompetitionAccess[]>(
      `SELECT c.id, c.organization_id AS organizationId, c.organizer_id AS organizerId, c.status,
         o.locked AS organizationLocked
       FROM competitions c LEFT JOIN organizations o ON o.id=c.organization_id WHERE c.id=? FOR UPDATE`,
      [competitionId],
    )
    const competition = rows[0]
    if (!competition || !competition.organizationId) { await connection.rollback(); return "not-found" }
    const master = isTrue(actor.master)
    if (!master && isTrue(competition.organizationLocked)) { await connection.rollback(); return "not-found" }
    if (!master && !userMatchesTenant(actorId, competition.organizationId)) { await connection.rollback(); return "not-found" }
    if (!master) {
      const membership = await connection.query<Array<{ user_id: string }>>(
        "SELECT user_id FROM organization_memberships WHERE user_id=? AND organization_id=? AND role IN ('ADMIN','ORGANIZER') LIMIT 1",
        [actorId, competition.organizationId],
      )
      if (membership.length === 0) { await connection.rollback(); return "forbidden" }
    }
    if (competition.status !== "PLANNING") { await connection.rollback(); return "read-only" }
    // Spring binds these values as UUIDs before checking duplicates or querying.
    // Normalize first so casing differences cannot select the same organizer twice.
    const normalizedOrganizerIds = organizerIds.map((id) => id.toLowerCase())
    const selectedIds = [...new Set(normalizedOrganizerIds)]
    if (selectedIds.length !== normalizedOrganizerIds.length || selectedIds.includes((competition.organizerId ?? "").toLowerCase())) {
      await connection.rollback(); return "invalid"
    }
    const existingRows = await connection.query<Array<{ user_id: string }>>(
      "SELECT user_id FROM competition_organizers WHERE competition_id=? FOR UPDATE", [competitionId],
    )
    const existingIds = new Set(existingRows.map(({ user_id }) => user_id))
    if (selectedIds.length > 0) {
      const placeholders = selectedIds.map(() => "?").join(",")
      const users = await connection.query<Array<{ id: string; active: number | boolean }>>(
        `SELECT u.id, EXISTS(SELECT 1 FROM organization_memberships om
           WHERE om.user_id=u.id AND om.organization_id=? AND om.role='ORGANIZER') AS active
         FROM app_users u WHERE u.id IN (${placeholders}) FOR UPDATE`,
        [competition.organizationId, ...selectedIds],
      )
      if (users.length !== selectedIds.length || users.some(({ id, active }) => !isTrue(active) && !existingIds.has(id))) {
        await connection.rollback(); return "invalid"
      }
    }
    await connection.query("DELETE FROM competition_organizers WHERE competition_id=?", [competitionId])
    for (const userId of selectedIds) {
      await connection.query("INSERT INTO competition_organizers (competition_id, user_id) VALUES (?, ?)", [competitionId, userId])
    }
    await connection.commit()
    return "updated"
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}
