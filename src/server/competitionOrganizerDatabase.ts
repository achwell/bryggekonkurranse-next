import "server-only"

import { databasePool } from "@/server/authDatabase"
import type { CompetitionOrganizers } from "@/api/generated/types.gen"

type CompetitionAccess = {
  id: string
  organizationId: string | null
  organizerId: string | null
  status: string
  organizationLocked: number | boolean | null
}

const isTrue = (value: number | boolean | null | undefined) => value === true || value === 1

const authorizeCompetition = async (competitionId: string, actorId: string) => {
  const pool = databasePool()
  const rows = await pool.query<CompetitionAccess[]>(
    `SELECT c.id, c.organization_id AS organizationId, c.organizer_id AS organizerId, c.status,
       o.locked AS organizationLocked
     FROM competitions c LEFT JOIN organizations o ON o.id=c.organization_id WHERE c.id=? LIMIT 1`,
    [competitionId],
  )
  const competition = rows[0]
  if (!competition || !competition.organizationId) return { type: "not-found" as const }
  const roleRows = await pool.query<Array<{ role: string }>>(
    "SELECT role FROM user_roles WHERE user_id=? AND role='MASTER' LIMIT 1", [actorId],
  )
  const master = roleRows.length > 0
  if (!master && isTrue(competition.organizationLocked)) return { type: "not-found" as const }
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

export const getCompetitionOrganizers = async (competitionId: string, actorId: string): Promise<CompetitionOrganizers | "not-found" | "forbidden"> => {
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
    candidates: rows.map(({ id, name, active }) => ({ id, name, active: isTrue(active) })),
    selectedIds: selected.map(({ userId }) => userId),
  }
}

export const replaceCompetitionOrganizers = async (
  competitionId: string,
  actorId: string,
  organizerIds: string[],
): Promise<"updated" | "not-found" | "forbidden" | "read-only" | "invalid"> => {
  const pool = databasePool()
  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    const rows = await connection.query<CompetitionAccess[]>(
      `SELECT c.id, c.organization_id AS organizationId, c.organizer_id AS organizerId, c.status,
         o.locked AS organizationLocked
       FROM competitions c LEFT JOIN organizations o ON o.id=c.organization_id WHERE c.id=? FOR UPDATE`,
      [competitionId],
    )
    const competition = rows[0]
    if (!competition || !competition.organizationId) { await connection.rollback(); return "not-found" }
    const masterRows = await connection.query<Array<{ user_id: string }>>(
      "SELECT user_id FROM user_roles WHERE user_id=? AND role='MASTER' LIMIT 1", [actorId],
    )
    const master = masterRows.length > 0
    if (!master && isTrue(competition.organizationLocked)) { await connection.rollback(); return "not-found" }
    if (!master) {
      const membership = await connection.query<Array<{ user_id: string }>>(
        "SELECT user_id FROM organization_memberships WHERE user_id=? AND organization_id=? AND role IN ('ADMIN','ORGANIZER') LIMIT 1",
        [actorId, competition.organizationId],
      )
      if (membership.length === 0) { await connection.rollback(); return "forbidden" }
    }
    if (competition.status !== "PLANNING") { await connection.rollback(); return "read-only" }
    const selectedIds = [...new Set(organizerIds)]
    if (selectedIds.length !== organizerIds.length || selectedIds.includes(competition.organizerId ?? "")) {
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
