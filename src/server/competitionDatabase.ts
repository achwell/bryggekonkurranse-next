import "server-only"

import { randomUUID } from "node:crypto"

import type { ClosedRoundResults, CompetitionArchiveAccess, CompetitionDetails, CompetitionResultsPreview, CompetitionStatus, CompetitionWrite, JudgingPanel, JudgingRound, JudgingRoundInfo, JudgingRoundWrite, JudgingSite, JudgingStage, JudgingWorkspace, OrganizerAssignment, OwnBeerResult, PublishedCompetitionResults, PublishedJudgeReview, PublishedRoundResults, RankedBeerResult } from "@/api/generated/types.gen"
import type { CompletedJudgeSheet, EntryFieldValue, JudgeAssignment, JudgeQualification } from "@/api/generated/types.gen"
import { databasePool } from "@/server/authDatabase"
import { isDemoFixtureUser, isDemoOrganization, organizationsShareTenant, userMatchesTenant } from "@/server/demoTenantBoundary"
import { normalizePageIndex } from "@/server/listPage"
import type { PagedList } from "@/types"

type DbCompetition = {
  id: string
  organizationId: string | null
  organizerId: string | null
  name: string
  eventDate: string | Date | null
  description: string | null
  registrationDeadline: string | Date | null
  shareCategoryReviews: number | boolean
  showJudgeNames: number | boolean
  status: CompetitionStatus
  openToAllBrewers: number | boolean
  judgingStarted: number | boolean
}

type DbVersion = { versionId: string; guidelineId: string; guidelineName: string; versionLabel: string }
const entryStyleCode = (categoryNumber: number, code: string) => /^[MC]\d+[A-Z]$/u.test(code) ? code : `${categoryNumber}${code}`
type DbRestriction = { versionId: string; categoryNumber: number }
type StageRow = { stage: JudgingStage; stagePosition: number | null; advanceCount: number | null }
type Access = { type: "ok"; organizationId: string } | { type: "unauthorized" | "forbidden" | "not-found" }

const bool = (value: number | boolean | null | undefined) => value === true || value === 1
const canonicalUuid = (value: string) => value.toLowerCase()
const compareText = (first: string, second: string) => first < second ? -1 : first > second ? 1 : 0
const normalizeJudgingPanelWrite = (body: { name: string; judgeIds: string[]; siteId?: string | null }) => ({
  ...body,
  judgeIds: body.judgeIds.map(canonicalUuid),
  siteId: body.siteId ? canonicalUuid(body.siteId) : null,
})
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
const sortPublishedRows = <T extends { rank: number; entryId: string }>(rows: T[]) =>
  rows.sort((first, second) => first.rank - second.rank || compareUuid(first.entryId, second.entryId))
const javaUuidOrderSql = (column: string) => {
  const hex = `REPLACE(LOWER(${column}), '-', '')`
  const signedNibble = (position: number) => `CASE SUBSTRING(${hex}, ${position}, 1)
    WHEN '0' THEN '8' WHEN '1' THEN '9' WHEN '2' THEN 'a' WHEN '3' THEN 'b'
    WHEN '4' THEN 'c' WHEN '5' THEN 'd' WHEN '6' THEN 'e' WHEN '7' THEN 'f'
    WHEN '8' THEN '0' WHEN '9' THEN '1' WHEN 'a' THEN '2' WHEN 'b' THEN '3'
    WHEN 'c' THEN '4' WHEN 'd' THEN '5' WHEN 'e' THEN '6' WHEN 'f' THEN '7' END`
  return `CONCAT(${signedNibble(1)}, SUBSTRING(${hex}, 2, 15), ${signedNibble(17)}, SUBSTRING(${hex}, 18, 15))`
}
const actorSessionAllowed = async (
  connection: Awaited<ReturnType<ReturnType<typeof databasePool>["getConnection"]>>,
  actorId: string,
) => {
  const rows = await connection.query<Array<{ master: number | boolean; hasMembership: number | boolean; hasUnlockedMembership: number | boolean }>>(
    `SELECT EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND r.role='MASTER') AS master,
       EXISTS(SELECT 1 FROM organization_memberships m WHERE m.user_id=u.id) AS hasMembership,
       EXISTS(SELECT 1 FROM organization_memberships m JOIN organizations o ON o.id=m.organization_id
              WHERE m.user_id=u.id AND o.locked=FALSE) AS hasUnlockedMembership
     FROM app_users u WHERE u.id=? LIMIT 1`, [actorId],
  )
  const actor = rows[0]
  return !!actor && (bool(actor.master) || !bool(actor.hasMembership) || bool(actor.hasUnlockedMembership))
}
const asDate = (value: string | Date | null) => value instanceof Date
  ? `${String(value.getFullYear()).padStart(4, "0")}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`
  : value
const validLocalDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/u.test(value)) return false
  const parsed = new Date(`${value}T00:00:00.000Z`)
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}
const allStages: JudgingStage[] = ["PRELIMINARY", "CATEGORY_FINAL", "OVERALL_FINAL"]
const demoOrganizationId = "00000000-0000-0000-0000-000000000001"
const isCompetitionStatus = (value: string): value is CompetitionStatus =>
  value === "PLANNING" || value === "REGISTRATION" || value === "JUDGING" || value === "COMPLETED" || value === "ARCHIVED"

const actorIsMaster = async (connection: Awaited<ReturnType<ReturnType<typeof databasePool>["getConnection"]>>, actorId: string) => {
  const rows = await connection.query<Array<{ user_id: string }>>(
    "SELECT user_id FROM user_roles WHERE user_id=? AND role='MASTER' LIMIT 1", [actorId],
  )
  return rows.length > 0
}

const resolveOrganization = async (
  connection: Awaited<ReturnType<ReturnType<typeof databasePool>["getConnection"]>>,
  actorId: string,
  requestedId: string | null | undefined,
): Promise<Access> => {
  const actorRows = await connection.query<Array<{ id: string; locked: number | boolean }>>(
    "SELECT id, locked FROM app_users WHERE id=? LIMIT 1", [actorId],
  )
  if (actorRows.length === 0) return { type: "unauthorized" }
  if (bool(actorRows[0].locked)) return { type: "unauthorized" }
  if (!await actorSessionAllowed(connection, actorId)) return { type: "unauthorized" }
  if (await actorIsMaster(connection, actorId)) {
    if (requestedId) {
      const requested = await connection.query<Array<{ id: string }>>(
        "SELECT id FROM organizations WHERE id=? AND locked=FALSE LIMIT 1", [requestedId],
      )
      if (requested.length > 0) return { type: "ok", organizationId: requested[0].id }
    }
    const fallback = await connection.query<Array<{ id: string }>>(
      "SELECT id FROM organizations WHERE locked=FALSE ORDER BY name LIMIT 1",
    )
    return fallback[0] ? { type: "ok", organizationId: fallback[0].id } : { type: "not-found" }
  }
  const memberships = await connection.query<Array<{ organizationId: string }>>(
    `SELECT om.organization_id AS organizationId FROM organization_memberships om JOIN organizations o ON o.id=om.organization_id
     WHERE om.user_id=? AND o.locked=FALSE AND om.role IN ('ADMIN','ORGANIZER')
       AND (? IS NULL OR om.organization_id=?) ORDER BY o.name`,
    [actorId, requestedId ?? null, requestedId ?? null],
  )
  const matchingMembership = memberships.find(({ organizationId }) => userMatchesTenant(actorId, organizationId))
  return matchingMembership ? { type: "ok", organizationId: matchingMembership.organizationId } : { type: "forbidden" }
}

const manageCompetition = async (
  connection: Awaited<ReturnType<ReturnType<typeof databasePool>["getConnection"]>>,
  actorId: string,
  competitionId: string,
  lock = false,
): Promise<{ type: "ok"; competition: DbCompetition } | { type: "unauthorized" | "forbidden" | "not-found" }> => {
  const actorRows = await connection.query<Array<{
    id: string
    locked: number | boolean
    isMaster: number | boolean
    hasMembership: number | boolean
    hasUnlockedMembership: number | boolean
  }>>(
    `SELECT u.id, u.locked,
       EXISTS(SELECT 1 FROM user_roles ur WHERE ur.user_id=u.id AND ur.role='MASTER') AS isMaster,
       EXISTS(SELECT 1 FROM organization_memberships om WHERE om.user_id=u.id) AS hasMembership,
       EXISTS(SELECT 1 FROM organization_memberships om JOIN organizations member_org ON member_org.id=om.organization_id
              WHERE om.user_id=u.id AND member_org.locked=FALSE) AS hasUnlockedMembership
     FROM app_users u WHERE u.id=? LIMIT 1`, [actorId],
  )
  if (actorRows.length === 0) return { type: "unauthorized" }
  const actor = actorRows[0]
  if (bool(actor.locked) || (!bool(actor.isMaster) && bool(actor.hasMembership) && !bool(actor.hasUnlockedMembership))) {
    return { type: "unauthorized" }
  }
  const competitions = await connection.query<DbCompetition[]>(
    `SELECT c.id, c.organization_id AS organizationId, c.organizer_id AS organizerId, c.name, c.event_date AS eventDate,
       c.description, c.registration_deadline AS registrationDeadline, c.share_category_reviews AS shareCategoryReviews,
       c.show_judge_names AS showJudgeNames, c.status, c.open_to_all_brewers AS openToAllBrewers, o.locked AS organizationLocked
       , c.judging_started AS judgingStarted
     FROM competitions c LEFT JOIN organizations o ON o.id=c.organization_id WHERE c.id=? LIMIT 1${lock ? " FOR UPDATE" : ""}`, [competitionId],
  )
  const competition = competitions[0]
  if (!competition) return { type: "not-found" }
  const master = await actorIsMaster(connection, actorId)
  if (master) return { type: "ok", competition }
  if (!userMatchesTenant(actorId, competition.organizationId)) return { type: "not-found" }
  if (competition.organizationId && await (async () => {
    const lockedRows = await connection.query<Array<{ locked: number | boolean }>>(
      "SELECT locked FROM organizations WHERE id=? LIMIT 1", [competition.organizationId],
    )
    return !lockedRows.length || bool(lockedRows[0].locked)
  })()) return { type: "not-found" }
  const memberships = await connection.query<Array<{ userId: string }>>(
    `SELECT user_id AS userId FROM organization_memberships
     WHERE user_id=? AND organization_id=? AND role IN ('ADMIN','ORGANIZER') LIMIT 1`, [actorId, competition.organizationId],
  )
  if (memberships.length > 0) return { type: "ok", competition }
  const coOrganizer = await connection.query<Array<{ userId: string }>>(
    "SELECT user_id AS userId FROM competition_organizers WHERE competition_id=? AND user_id=? LIMIT 1", [competitionId, actorId],
  )
  return coOrganizer.length > 0 ? { type: "ok", competition } : { type: "forbidden" }
}

export const removeCompetitionJudgeAssignment = async (actorId: string, competitionId: string, assignmentId: string) => {
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const access = await manageCompetition(connection, actorId, competitionId, true)
    if (access.type !== "ok") { await connection.rollback(); return access.type }
    if (!["PLANNING", "REGISTRATION", "JUDGING"].includes(access.competition.status)) {
      await connection.rollback(); return "conflict" as const
    }
    const assignments = await connection.query<Array<{ roundId: string; closed: number | boolean; panelManaged: number | boolean }>>(
      `SELECT a.round_id AS roundId, r.closed, r.panel_managed AS panelManaged
       FROM judging_assignments a JOIN judging_rounds r ON r.id=a.round_id
       JOIN beer_entries e ON e.id=a.entry_id
       WHERE a.id=? AND e.competition_id=? LIMIT 1 FOR UPDATE`, [assignmentId, competitionId],
    )
    const assignment = assignments[0]
    if (!assignment) { await connection.rollback(); return "not-found" as const }
    if (bool(assignment.closed) || bool(assignment.panelManaged)) { await connection.rollback(); return "conflict" as const }
    await connection.query("DELETE FROM judging_assignments WHERE id=?", [assignmentId])
    await connection.commit()
    return "deleted" as const
  } catch (error) {
    await connection.rollback()
    throw error
  } finally { connection.release() }
}

export const createCompetitionJudgeAssignment = async (actorId: string, competitionId: string, body: { entryId: string; judgeId: string; roundId: string }) => {
  // Spring binds these identifiers as UUID values before any database lookup.
  const entryId = body.entryId.toLowerCase()
  const judgeId = body.judgeId.toLowerCase()
  const roundId = body.roundId.toLowerCase()
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const access = await manageCompetition(connection, actorId, competitionId, true)
    if (access.type !== "ok") { await connection.rollback(); return access.type }
    if (!["PLANNING", "REGISTRATION", "JUDGING"].includes(access.competition.status)) {
      await connection.rollback(); return "conflict" as const
    }
    const rounds = await connection.query<Array<{ id: string; name: string; stage: JudgingRoundInfo["stage"]; closed: number | boolean; panelManaged: number | boolean; siteId: string; siteName: string }>>(
      `SELECT r.id, r.name, r.stage, r.closed, r.panel_managed AS panelManaged, s.id AS siteId, s.name AS siteName
       FROM judging_rounds r JOIN judging_sites s ON s.id=r.site_id
       WHERE r.id=? AND r.competition_id=? LIMIT 1 FOR UPDATE`, [roundId, competitionId],
    )
    const round = rounds[0]
    if (!round) { await connection.rollback(); return "not-found" as const }
    if (bool(round.closed) || bool(round.panelManaged)) { await connection.rollback(); return "conflict" as const }
    const eligible = await connection.query<Array<{ found: number | boolean }>>(
      `SELECT EXISTS(SELECT 1 FROM judging_round_entries re JOIN judging_site_judges sj ON sj.site_id=? AND sj.judge_id=?
       WHERE re.round_id=? AND re.competition_id=? AND re.entry_id=?) AS found`,
      [round.siteId, judgeId, roundId, competitionId, entryId],
    )
    if (!bool(eligible[0]?.found)) { await connection.rollback(); return "invalid-selection" as const }
    const judges = await connection.query<Array<{ name: string; organizationId: string | null; isMaster: number | boolean; judgeActive: number | boolean }>>(
      `SELECT u.display_name AS name, om.organization_id AS organizationId,
         EXISTS(SELECT 1 FROM user_roles ur WHERE ur.user_id=u.id AND ur.role='MASTER') AS isMaster, u.judge_active AS judgeActive
       FROM app_users u LEFT JOIN organization_memberships om ON om.user_id=u.id AND om.role='JUDGE' AND om.organization_id=?
       WHERE u.id=? LIMIT 1`, [access.competition.organizationId, judgeId],
    )
    const judge = judges[0]
    if (!judge || !bool(judge.judgeActive) || (!bool(judge.isMaster) && !judge.organizationId)) { await connection.rollback(); return "invalid-judge" as const }
    const duplicate = await connection.query<Array<{ found: number | boolean }>>(
      "SELECT EXISTS(SELECT 1 FROM judging_assignments WHERE round_id=? AND entry_id=? AND judge_id=?) AS found", [roundId, entryId, judgeId],
    )
    if (bool(duplicate[0]?.found)) { await connection.rollback(); return "conflict" as const }
    const eligibility = await connection.query<Array<{ found: number | boolean }>>(
      `SELECT EXISTS(
         SELECT 1 FROM beer_entries judge_entry
         JOIN beer_styles judge_style ON judge_style.id=judge_entry.style_id
         JOIN style_categories judge_category ON judge_category.id=judge_style.category_id
         WHERE judge_entry.competition_id=? AND judge_entry.brewer_id=? AND (
           (SELECT stage FROM judging_rounds WHERE id=?)='OVERALL_FINAL' AND EXISTS(
             SELECT 1 FROM judging_round_entries re
             JOIN beer_entries round_entry ON round_entry.id=re.entry_id
             JOIN beer_styles round_style ON round_style.id=round_entry.style_id
             JOIN style_categories round_category ON round_category.id=round_style.category_id
             WHERE re.round_id=? AND round_entry.style_version_id=judge_entry.style_version_id
               AND round_category.category_number=judge_category.category_number
           ) OR
           (SELECT stage FROM judging_rounds WHERE id=?)<>'OVERALL_FINAL' AND EXISTS(
             SELECT 1 FROM beer_entries target_entry
             JOIN beer_styles target_style ON target_style.id=target_entry.style_id
             JOIN style_categories target_category ON target_category.id=target_style.category_id
             WHERE target_entry.id=? AND target_entry.style_version_id=judge_entry.style_version_id
               AND target_category.category_number=judge_category.category_number
           )
         )
       ) AS found`,
      [competitionId, judgeId, roundId, roundId, roundId, entryId],
    )
    if (bool(eligibility[0]?.found)) { await connection.rollback(); return "conflict" as const }
    const judgeNumberRows = await connection.query<Array<{ judgeNumber: number }>>(
      "SELECT judge_number AS judgeNumber FROM competition_judge_numbers WHERE competition_id=? AND judge_id=? LIMIT 1 FOR UPDATE", [competitionId, judgeId],
    )
    let judgeNumber = judgeNumberRows[0]?.judgeNumber
    if (!judgeNumber) {
      const maximum = await connection.query<Array<{ maximum: number | null }>>(
        "SELECT MAX(judge_number) AS maximum FROM competition_judge_numbers WHERE competition_id=? FOR UPDATE", [competitionId],
      )
      judgeNumber = Number(maximum[0]?.maximum ?? 0) + 1
      await connection.query("INSERT INTO competition_judge_numbers (competition_id, judge_id, judge_number) VALUES (?, ?, ?)", [competitionId, judgeId, judgeNumber])
    }
    const id = randomUUID()
    await connection.query("INSERT INTO judging_assignments (id, entry_id, judge_id, round_id) VALUES (?, ?, ?, ?)", [id, entryId, judgeId, roundId])
    await connection.commit()
    return {
      id,
      judge: { id: judgeId, name: judge.name, judgeNumber },
      ineligible: false,
      review: null,
      round: { id: round.id, name: round.name, siteName: round.siteName, stage: round.stage, closed: false },
    } satisfies OrganizerAssignment
  } catch (error) {
    await connection.rollback()
    throw error
  } finally { connection.release() }
}

export const deleteCompetitionJudgingRound = async (actorId: string, competitionId: string, roundId: string) => {
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const access = await manageCompetition(connection, actorId, competitionId, true)
    if (access.type !== "ok") { await connection.rollback(); return access.type }
    if (!["PLANNING", "REGISTRATION", "JUDGING"].includes(access.competition.status)) {
      await connection.rollback(); return "conflict" as const
    }
    const rounds = await connection.query<Array<{ closed: number | boolean; hasScoredAssignments: number | boolean }>>(
      `SELECT r.closed, EXISTS(SELECT 1 FROM judging_assignments a WHERE a.round_id=r.id AND a.score IS NOT NULL) AS hasScoredAssignments
       FROM judging_rounds r WHERE r.id=? AND r.competition_id=? LIMIT 1 FOR UPDATE`, [roundId, competitionId],
    )
    const round = rounds[0]
    if (!round) { await connection.rollback(); return "not-found" as const }
    if (bool(round.closed) || bool(round.hasScoredAssignments)) { await connection.rollback(); return "conflict" as const }
    await connection.query("DELETE FROM judging_rounds WHERE id=?", [roundId])
    await syncCompetitionJudgingSites(connection, competitionId)
    await connection.commit()
    return "deleted" as const
  } catch (error) {
    await connection.rollback()
    throw error
  } finally { connection.release() }
}

export const createCompetitionJudgingRound = async (actorId: string, competitionId: string, body: JudgingRoundWrite) => {
  // Spring binds these request values as UUIDs; UUID casing is not identity.
  const siteId = body.siteId.toLowerCase()
  const entryIds = body.entryIds.map((id) => id.toLowerCase())
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const access = await manageCompetition(connection, actorId, competitionId, true)
    if (access.type !== "ok") { await connection.rollback(); return access.type }
    if (!["PLANNING", "REGISTRATION", "JUDGING"].includes(access.competition.status)) { await connection.rollback(); return "conflict" as const }
    const name = body.name.trim()
    if (!name || name.length > 160 || entryIds.length === 0 || new Set(entryIds).size !== entryIds.length) {
      await connection.rollback(); return "invalid" as const
    }
    await syncCompetitionJudgingSites(connection, competitionId)
    const sites = await connection.query<Array<{ id: string; versionId: string; categoryNumber: number; name: string }>>(
      `SELECT s.id, s.version_id AS versionId, s.category_number AS categoryNumber, s.name
       FROM judging_sites s WHERE s.id=? AND s.competition_id=?
         AND EXISTS(SELECT 1 FROM beer_entries e JOIN beer_styles st ON st.id=e.style_id JOIN style_categories c ON c.id=st.category_id
           WHERE e.competition_id=s.competition_id AND e.style_version_id=s.version_id AND c.category_number=s.category_number)
      LIMIT 1 FOR UPDATE`, [siteId, competitionId],
    )
    const site = sites[0]
    if (!site) { await connection.rollback(); return "not-found" as const }
    const selected = await connection.query<Array<{ id: string; versionId: string; categoryNumber: number; disqualified: number | boolean }>>(
      `SELECT e.id, e.style_version_id AS versionId, c.category_number AS categoryNumber, (e.disqualification_comment IS NOT NULL) AS disqualified
       FROM beer_entries e JOIN beer_styles s ON s.id=e.style_id JOIN style_categories c ON c.id=s.category_id
       WHERE e.competition_id=? AND e.id IN (${entryIds.map(() => "?").join(",")})`, [competitionId, ...entryIds],
    )
    if (selected.length !== entryIds.length || selected.some(({ disqualified }) => bool(disqualified))) { await connection.rollback(); return "invalid-selection" as const }
    if (body.stage !== "OVERALL_FINAL" && selected.some((entry) => entry.versionId !== site.versionId || entry.categoryNumber !== site.categoryNumber)) {
      await connection.rollback(); return "invalid-selection" as const
    }
    const stages = await connection.query<Array<{ stage: JudgingStage; stagePosition: number }>>(
      "SELECT stage, stage_position AS stagePosition FROM competition_judging_stages WHERE competition_id=? ORDER BY stage_position", [competitionId],
    )
    const stagePosition = stages.findIndex(({ stage }) => stage === body.stage)
    if (stagePosition < 0) { await connection.rollback(); return "invalid" as const }
    const rounds = await connection.query<Array<{ id: string; siteId: string; stage: JudgingStage; closed: number | boolean }>>(
      "SELECT id, site_id AS siteId, stage, closed FROM judging_rounds WHERE competition_id=? ORDER BY id FOR UPDATE", [competitionId],
    )
    if (rounds.some(({ stage }) => stages.findIndex((item) => item.stage === stage) > stagePosition)) { await connection.rollback(); return "conflict" as const }
    const currentRounds = rounds.filter(({ stage }) => stage === body.stage)
    if ((body.stage === "OVERALL_FINAL" && currentRounds.length > 0) || (body.stage === "CATEGORY_FINAL" && currentRounds.some(({ siteId }) => siteId === site.id))) {
      await connection.rollback(); return "conflict" as const
    }
    const scheduled = rounds.length ? await connection.query<Array<{ entryId: string }>>(
      `SELECT re.entry_id AS entryId FROM judging_round_entries re JOIN judging_rounds r ON r.id=re.round_id
       WHERE r.competition_id=? AND r.stage=?`, [competitionId, body.stage],
    ) : []
    if (entryIds.some((entryId) => scheduled.some((row) => row.entryId === entryId))) { await connection.rollback(); return "invalid-selection" as const }
    const nonDisqualified = await connection.query<Array<{ id: string; versionId: string; categoryNumber: number }>>(
      `SELECT e.id, e.style_version_id AS versionId, c.category_number AS categoryNumber FROM beer_entries e
       JOIN beer_styles s ON s.id=e.style_id JOIN style_categories c ON c.id=s.category_id
       WHERE e.competition_id=? AND e.disqualification_comment IS NULL`, [competitionId],
    )
    const chosen = new Set(entryIds)
    if (stagePosition === 0 && body.stage !== "PRELIMINARY") {
      const required = nonDisqualified.filter((entry) => body.stage === "OVERALL_FINAL" || (entry.versionId === site.versionId && entry.categoryNumber === site.categoryNumber)).map(({ id }) => id)
      if (required.length !== chosen.size || required.some((id) => !chosen.has(id))) { await connection.rollback(); return "invalid-selection" as const }
    } else if (stagePosition > 0) {
      const previousStage = stages[stagePosition - 1].stage
      const previousRounds = rounds.filter(({ stage }) => stage === previousStage)
      if (!previousRounds.length || rounds.some(({ stage, closed }) => stages.findIndex((item) => item.stage === stage) < stagePosition && !bool(closed))) { await connection.rollback(); return "conflict" as const }
      const firstRounds = rounds.filter(({ stage }) => stage === stages[0].stage)
      if (!firstRounds.length) { await connection.rollback(); return "conflict" as const }
      const firstIds = firstRounds.map(({ id }) => id)
      const firstEntries = await connection.query<Array<{ entryId: string }>>(
        `SELECT DISTINCT entry_id AS entryId FROM judging_round_entries WHERE round_id IN (${firstIds.map(() => "?").join(",")})`, firstIds,
      )
      if (nonDisqualified.some(({ id }) => !firstEntries.some(({ entryId }) => entryId === id))) { await connection.rollback(); return "conflict" as const }
      if (stagePosition > 1) {
        const earlierSites = new Set(rounds.filter(({ stage }) => stage === stages[stagePosition - 2].stage).map(({ siteId }) => siteId))
        const completedSites = new Set(previousRounds.map(({ siteId }) => siteId))
        if ([...earlierSites].some((siteId) => !completedSites.has(siteId))) { await connection.rollback(); return "conflict" as const }
      }
      const previousIds = previousRounds.map(({ id }) => id)
      const prior = await connection.query<Array<{ entryId: string }>>(
        `SELECT DISTINCT entry_id AS entryId FROM judging_round_entries WHERE round_id IN (${previousIds.map(() => "?").join(",")})`, previousIds,
      )
      const advanced = new Set(prior.map(({ entryId }) => entryId).filter((id) => nonDisqualified.some((entry) => entry.id === id)))
      if ([...chosen].some((id) => !advanced.has(id))) { await connection.rollback(); return "invalid-selection" as const }
      const scoredRows = await connection.query<Array<{ entryId: string }>>(
        `SELECT DISTINCT a.entry_id AS entryId FROM judging_assignments a JOIN judging_rounds r ON r.id=a.round_id
         JOIN beer_entries assigned_entry ON assigned_entry.id=a.entry_id
         JOIN beer_styles assigned_style ON assigned_style.id=assigned_entry.style_id
         JOIN style_categories assigned_category ON assigned_category.id=assigned_style.category_id
         WHERE a.round_id IN (${previousIds.map(() => "?").join(",")}) AND a.score IS NOT NULL AND NOT EXISTS(
           SELECT 1 FROM beer_entries judge_entry JOIN beer_styles judge_style ON judge_style.id=judge_entry.style_id
           JOIN style_categories judge_category ON judge_category.id=judge_style.category_id
           WHERE judge_entry.competition_id=? AND judge_entry.brewer_id=a.judge_id AND (
             (r.stage='OVERALL_FINAL' AND EXISTS(
               SELECT 1 FROM judging_round_entries re JOIN beer_entries re_entry ON re_entry.id=re.entry_id
               JOIN beer_styles re_style ON re_style.id=re_entry.style_id JOIN style_categories re_category ON re_category.id=re_style.category_id
               WHERE re.round_id=r.id AND re_entry.style_version_id=judge_entry.style_version_id
                 AND re_category.category_number=judge_category.category_number
             )) OR (r.stage<>'OVERALL_FINAL' AND assigned_entry.style_version_id=judge_entry.style_version_id
               AND assigned_category.category_number=judge_category.category_number)
           )
         )`, [...previousIds, competitionId],
      )
      const scored = new Set(scoredRows.map(({ entryId }) => entryId))
      if ([...advanced].some((id) => !scored.has(id))) { await connection.rollback(); return "conflict" as const }
    }
    const id = randomUUID()
    await connection.query("INSERT INTO judging_rounds (id, competition_id, site_id, stage, name) VALUES (?, ?, ?, ?, ?)", [id, competitionId, site.id, body.stage, name])
    for (const entryId of entryIds) await connection.query(
      "INSERT INTO judging_round_entries (competition_id, round_id, entry_id) VALUES (?, ?, ?)", [competitionId, id, entryId],
    )
    await connection.query("UPDATE competitions SET judging_started=TRUE WHERE id=?", [competitionId])
    await connection.commit()
    return { id, siteId: site.id, stage: body.stage, name, closed: false, panelManaged: false, entryIds, panelJudgeIds: [], ineligibleJudgeIds: [] } satisfies JudgingRound
  } catch (error) {
    await connection.rollback()
    throw error
  } finally { connection.release() }
}

export const closeCompetitionJudgingRound = async (actorId: string, competitionId: string, roundId: string) => {
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const access = await manageCompetition(connection, actorId, competitionId, true)
    if (access.type !== "ok") { await connection.rollback(); return access.type }
    if (access.competition.status !== "JUDGING") { await connection.rollback(); return "conflict" as const }
    const rounds = await connection.query<Array<{ closed: number | boolean; panelManaged: number | boolean; stage: JudgingStage }>>(
      "SELECT closed, panel_managed AS panelManaged, stage FROM judging_rounds WHERE id=? AND competition_id=? LIMIT 1 FOR UPDATE", [roundId, competitionId],
    )
    const round = rounds[0]
    if (!round) { await connection.rollback(); return "not-found" as const }
    if (bool(round.closed)) { await connection.commit(); return "closed" as const }
    const activeEntries = await connection.query<Array<{ id: string; versionId: string; categoryNumber: number }>>(
      `SELECT e.id, e.style_version_id AS versionId, c.category_number AS categoryNumber
       FROM judging_round_entries re JOIN beer_entries e ON e.id=re.entry_id
       JOIN beer_styles s ON s.id=e.style_id JOIN style_categories c ON c.id=s.category_id
       WHERE re.round_id=? AND e.disqualification_comment IS NULL`, [roundId],
    )
    const reviews = await connection.query<Array<{ entryId: string; judgeId: string; score: number | null }>>(
      `SELECT a.entry_id AS entryId, a.judge_id AS judgeId, a.score FROM judging_assignments a
       JOIN beer_entries e ON e.id=a.entry_id WHERE a.round_id=? AND e.disqualification_comment IS NULL`, [roundId],
    )
    if (reviews.some(({ score }) => score === null) || activeEntries.some(({ id }) => !reviews.some((review) => review.entryId === id))) {
      await connection.rollback(); return "incomplete" as const
    }
    if (bool(round.panelManaged) && activeEntries.length > 0) {
      const panel = await connection.query<Array<{ judgeId: string }>>(
        "SELECT judge_id AS judgeId FROM judging_round_panel_members WHERE round_id=? ORDER BY member_position", [roundId],
      )
      const panelIds = new Set(panel.map(({ judgeId }) => judgeId))
      if (panelIds.size < 2 || activeEntries.some(({ id }) => {
        const assigned = new Set(reviews.filter((review) => review.entryId === id).map(({ judgeId }) => judgeId))
        return assigned.size !== panelIds.size || [...assigned].some((judgeId) => !panelIds.has(judgeId))
      })) { await connection.rollback(); return "incomplete" as const }
    }
    const ineligible = await connection.query<Array<{ found: number | boolean }>>(
      `SELECT EXISTS(
         SELECT 1 FROM judging_assignments a JOIN beer_entries assigned ON assigned.id=a.entry_id
         JOIN beer_styles assigned_style ON assigned_style.id=assigned.style_id
         JOIN style_categories assigned_category ON assigned_category.id=assigned_style.category_id
         JOIN beer_entries judge_entry ON judge_entry.competition_id=? AND judge_entry.brewer_id=a.judge_id
         JOIN beer_styles judge_style ON judge_style.id=judge_entry.style_id
         JOIN style_categories judge_category ON judge_category.id=judge_style.category_id
         WHERE a.round_id=? AND assigned.disqualification_comment IS NULL AND (
           ( ?='OVERALL_FINAL' AND EXISTS(
             SELECT 1 FROM judging_round_entries re JOIN beer_entries re_entry ON re_entry.id=re.entry_id
             JOIN beer_styles re_style ON re_style.id=re_entry.style_id JOIN style_categories re_category ON re_category.id=re_style.category_id
             WHERE re.round_id=? AND re_entry.style_version_id=judge_entry.style_version_id AND re_category.category_number=judge_category.category_number
           )) OR (?<>'OVERALL_FINAL' AND assigned.style_version_id=judge_entry.style_version_id
             AND assigned_category.category_number=judge_category.category_number)
         )
       ) AS found`, [competitionId, roundId, round.stage, roundId, round.stage],
    )
    if (bool(ineligible[0]?.found)) { await connection.rollback(); return "ineligible" as const }
    await connection.query("UPDATE judging_rounds SET closed=TRUE WHERE id=?", [roundId])
    await connection.commit()
    return "closed" as const
  } catch (error) {
    await connection.rollback()
    throw error
  } finally { connection.release() }
}

export const setCompetitionEntryDisqualified = async (actorId: string, competitionId: string, entryId: string, comment: string | null) => {
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const access = await manageCompetition(connection, actorId, competitionId, true)
    if (access.type !== "ok") { await connection.rollback(); return access.type }
    if (!["PLANNING", "REGISTRATION", "JUDGING"].includes(access.competition.status)) { await connection.rollback(); return "conflict" as const }
    if (bool(access.competition.judgingStarted)) { await connection.rollback(); return "conflict" as const }
    if (comment !== null && (!comment.trim() || comment.length > 8000)) { await connection.rollback(); return "invalid" as const }
    const entries = await connection.query<Array<{ id: string }>>(
      "SELECT id FROM beer_entries WHERE id=? AND competition_id=? LIMIT 1 FOR UPDATE", [entryId, competitionId],
    )
    if (!entries.length) { await connection.rollback(); return "not-found" as const }
    await connection.query("UPDATE beer_entries SET disqualification_comment=? WHERE id=?", [comment?.trim() || null, entryId])
    await connection.query(
      `UPDATE competition_result_rows rr JOIN competition_result_publications rp ON rp.id=rr.publication_id
       SET rr.disqualified=? WHERE rp.competition_id=? AND rr.entry_id=?`, [comment !== null, competitionId, entryId],
    )
    await connection.commit()
    return "updated" as const
  } catch (error) {
    await connection.rollback()
    throw error
  } finally { connection.release() }
}

export const disqualifyAssignedCompetitionEntry = async (judgeId: string, competitionId: string, assignmentId: string, comment: string) => {
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const competitions = await connection.query<Array<{ status: string; organizationId: string | null; organizationLocked: number | boolean | null }>>(
      `SELECT c.status, c.organization_id AS organizationId, o.locked AS organizationLocked
       FROM competitions c LEFT JOIN organizations o ON o.id=c.organization_id WHERE c.id=? LIMIT 1 FOR UPDATE`, [competitionId],
    )
    const competition = competitions[0]
    if (!competition) { await connection.rollback(); return "not-found" as const }
    if (competition.status !== "JUDGING") { await connection.rollback(); return "conflict" as const }
    const users = await connection.query<Array<{ isMaster: number | boolean; isJudge: number | boolean }>>(
      `SELECT EXISTS(SELECT 1 FROM user_roles WHERE user_id=? AND role='MASTER') AS isMaster,
         EXISTS(SELECT 1 FROM organization_memberships WHERE user_id=? AND organization_id=? AND role='JUDGE') AS isJudge
       FROM app_users WHERE id=? LIMIT 1 FOR UPDATE`, [judgeId, judgeId, competition.organizationId, judgeId],
    )
    if (!users.length) { await connection.rollback(); return "unauthorized" as const }
    if (!await actorSessionAllowed(connection, judgeId)) { await connection.rollback(); return "unauthorized" as const }
    const master = bool(users[0].isMaster)
    if (!master && !userMatchesTenant(judgeId, competition.organizationId)) { await connection.rollback(); return "not-found" as const }
    if (!master && bool(competition.organizationLocked)) { await connection.rollback(); return "not-found" as const }
    if (!master && !bool(users[0].isJudge)) { await connection.rollback(); return "forbidden" as const }
    const assignments = await connection.query<Array<{ roundId: string; entryId: string; stage: JudgingStage; roundClosed: number | boolean; disqualificationComment: string | null }>>(
      `SELECT a.round_id AS roundId, e.id AS entryId, r.stage, r.closed AS roundClosed, e.disqualification_comment AS disqualificationComment
       FROM judging_assignments a JOIN beer_entries e ON e.id=a.entry_id JOIN judging_rounds r ON r.id=a.round_id
       WHERE a.id=? AND e.competition_id=? AND a.judge_id=? LIMIT 1 FOR UPDATE`, [assignmentId, competitionId, judgeId],
    )
    const assignment = assignments[0]
    if (!assignment) { await connection.rollback(); return "not-found" as const }
    if (bool(assignment.roundClosed)) { await connection.rollback(); return "conflict" as const }
    if (assignment.disqualificationComment !== null) { await connection.rollback(); return "already-disqualified" as const }
    if (!comment.trim() || comment.length > 8000) { await connection.rollback(); return "invalid" as const }
    const conflict = await connection.query<Array<{ found: number | boolean }>>(
      `SELECT EXISTS(
         SELECT 1 FROM beer_entries judge_entry JOIN beer_styles judge_style ON judge_style.id=judge_entry.style_id
         JOIN style_categories judge_category ON judge_category.id=judge_style.category_id
         JOIN beer_entries target_entry ON target_entry.id=? JOIN beer_styles target_style ON target_style.id=target_entry.style_id
         JOIN style_categories target_category ON target_category.id=target_style.category_id
         WHERE judge_entry.competition_id=? AND judge_entry.brewer_id=? AND (
           (?='OVERALL_FINAL' AND EXISTS(
             SELECT 1 FROM judging_round_entries re JOIN beer_entries re_entry ON re_entry.id=re.entry_id
             JOIN beer_styles re_style ON re_style.id=re_entry.style_id JOIN style_categories re_category ON re_category.id=re_style.category_id
             WHERE re.round_id=? AND re_entry.style_version_id=judge_entry.style_version_id AND re_category.category_number=judge_category.category_number
           )) OR (?<>'OVERALL_FINAL' AND target_entry.style_version_id=judge_entry.style_version_id
             AND target_category.category_number=judge_category.category_number)
         )
       ) AS found`, [assignment.entryId, competitionId, judgeId, assignment.stage, assignment.roundId, assignment.stage],
    )
    if (bool(conflict[0]?.found)) { await connection.rollback(); return "judge-conflict" as const }
    await connection.query("UPDATE beer_entries SET disqualification_comment=? WHERE id=?", [comment.trim(), assignment.entryId])
    await connection.query(
      `UPDATE competition_result_rows rr JOIN competition_result_publications rp ON rp.id=rr.publication_id
       SET rr.disqualified=TRUE WHERE rp.competition_id=? AND rr.entry_id=?`, [competitionId, assignment.entryId],
    )
    await connection.commit()
    return "updated" as const
  } catch (error) {
    await connection.rollback()
    throw error
  } finally { connection.release() }
}

export const saveCompetitionJudgeReview = async (judgeId: string, competitionId: string, assignmentId: string, body: {
  score?: number | null; feedback?: string | null; date?: string | null; sheet?: Record<string, unknown> | null
}) => {
  if ((body.feedback?.length ?? 0) > 8000 || (body.date != null && !validLocalDate(body.date))) return "invalid" as const
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const competitions = await connection.query<Array<{ status: string; organizationId: string | null; organizationLocked: number | boolean | null }>>(
      `SELECT c.status, c.organization_id AS organizationId, o.locked AS organizationLocked
       FROM competitions c LEFT JOIN organizations o ON o.id=c.organization_id WHERE c.id=? LIMIT 1 FOR UPDATE`, [competitionId],
    )
    const competition = competitions[0]
    if (!competition) { await connection.rollback(); return "not-found" as const }
    if (competition.status !== "JUDGING") { await connection.rollback(); return "conflict" as const }
    const userRows = await connection.query<Array<{ isMaster: number | boolean; isJudge: number | boolean; locked: number | boolean }>>(
      `SELECT u.locked,
         EXISTS(SELECT 1 FROM user_roles WHERE user_id=u.id AND role='MASTER') AS isMaster,
         EXISTS(SELECT 1 FROM organization_memberships WHERE user_id=u.id AND organization_id=? AND role='JUDGE') AS isJudge
       FROM app_users u WHERE u.id=? LIMIT 1 FOR UPDATE`, [competition.organizationId, judgeId],
    )
    if (!userRows.length) { await connection.rollback(); return "unauthorized" as const }
    if (bool(userRows[0].locked) || !await actorSessionAllowed(connection, judgeId)) { await connection.rollback(); return "unauthorized" as const }
    const master = bool(userRows[0].isMaster)
    if (!master && !userMatchesTenant(judgeId, competition.organizationId)) { await connection.rollback(); return "not-found" as const }
    if (!master && bool(competition.organizationLocked)) { await connection.rollback(); return "not-found" as const }
    if (!master && !bool(userRows[0].isJudge)) { await connection.rollback(); return "forbidden" as const }
    const assignments = await connection.query<Array<{
      roundId: string; entryId: string; stage: JudgingStage; roundClosed: number | boolean; disqualificationComment: string | null
      beverageType: "BEER" | "MEAD" | "CIDER"; reviewDate: string | Date | null; sheet: string | null
    }>>(
      `SELECT a.round_id AS roundId, e.id AS entryId, r.stage, r.closed AS roundClosed, e.disqualification_comment AS disqualificationComment,
         g.beverage_type AS beverageType, a.review_date AS reviewDate, a.sheet
       FROM judging_assignments a JOIN beer_entries e ON e.id=a.entry_id JOIN judging_rounds r ON r.id=a.round_id
       JOIN beer_styles s ON s.id=e.style_id JOIN style_guideline_versions v ON v.id=e.style_version_id JOIN style_guidelines g ON g.id=v.guideline_id
       WHERE a.id=? AND e.competition_id=? AND a.judge_id=? LIMIT 1 FOR UPDATE`, [assignmentId, competitionId, judgeId],
    )
    const assignment = assignments[0]
    if (!assignment) { await connection.rollback(); return "not-found" as const }
    if (assignment.disqualificationComment !== null) { await connection.rollback(); return "conflict" as const }
    if (bool(assignment.roundClosed)) { await connection.rollback(); return "conflict" as const }
    const conflict = await connection.query<Array<{ found: number | boolean }>>(
      `SELECT EXISTS(SELECT 1 FROM beer_entries judge_entry JOIN beer_styles judge_style ON judge_style.id=judge_entry.style_id
       JOIN style_categories judge_category ON judge_category.id=judge_style.category_id
       JOIN beer_entries target_entry ON target_entry.id=? JOIN beer_styles target_style ON target_style.id=target_entry.style_id
       JOIN style_categories target_category ON target_category.id=target_style.category_id
       WHERE judge_entry.competition_id=? AND judge_entry.brewer_id=? AND (
         (?='OVERALL_FINAL' AND EXISTS(SELECT 1 FROM judging_round_entries re JOIN beer_entries re_entry ON re_entry.id=re.entry_id
           JOIN beer_styles re_style ON re_style.id=re_entry.style_id JOIN style_categories re_category ON re_category.id=re_style.category_id
           WHERE re.round_id=? AND re_entry.style_version_id=judge_entry.style_version_id AND re_category.category_number=judge_category.category_number)) OR
         (?<>'OVERALL_FINAL' AND target_entry.style_version_id=judge_entry.style_version_id AND target_category.category_number=judge_category.category_number)
       )) AS found`, [assignment.entryId, competitionId, judgeId, assignment.stage, assignment.roundId, assignment.stage],
    )
    if (bool(conflict[0]?.found)) { await connection.rollback(); return "judge-conflict" as const }
    const date = body.date ?? (assignment.sheet ? (() => { try { return (JSON.parse(assignment.sheet!) as { date?: string }).date } catch { return undefined } })() : undefined)
      ?? asDate(assignment.reviewDate) ?? new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Oslo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date())
    let score: number
    let sheetJson: string | null = null
    if (assignment.beverageType === "BEER") {
      const sheet = body.sheet as {
        qualification?: string
        aroma?: { score?: number; description?: string; deduction?: string }
        appearance?: { score?: number; description?: string }
        flavor?: { score?: number; description?: string; deduction?: string }
        mouthfeel?: { score?: number; description?: string }
      } | null | undefined
      if (!sheet || body.score != null) { await connection.rollback(); return "invalid" as const }
      const qualifications = await connection.query<Array<{ qualification: string }>>(
        "SELECT qualification FROM user_judge_qualifications WHERE user_id=?", [judgeId],
      )
      const effective = qualifications.map(({ qualification }) => qualification).filter((qualification) => qualification !== "NOT_CERTIFIED")
      if ((effective.length ? !effective.includes(sheet.qualification ?? "") : sheet.qualification !== "NOT_CERTIFIED")) { await connection.rollback(); return "invalid" as const }
      const criteria = [
        { value: sheet.aroma, max: 15, deduction: true, deductionText: sheet.aroma?.deduction },
        { value: sheet.appearance, max: 5, deduction: false, deductionText: undefined },
        { value: sheet.flavor, max: 25, deduction: true, deductionText: sheet.flavor?.deduction },
        { value: sheet.mouthfeel, max: 5, deduction: false, deductionText: undefined },
      ]
      if (criteria.some(({ value, max, deduction, deductionText }) => !value || !value.description?.trim() ||
        value.description.length > 8000 || !Number.isInteger(value.score) || value.score! < 0 || value.score! > max ||
        (deductionText?.length ?? 0) > 8000 ||
        (deduction && value.score! < max && !deductionText?.trim()))) {
        await connection.rollback(); return "invalid" as const
      }
      score = criteria.reduce((total, criterion) => total + criterion.value!.score!, 0)
      sheetJson = JSON.stringify({ assessment: sheet, date })
    } else {
      if (body.sheet != null || body.score == null || !Number.isInteger(body.score) || body.score < 0 || body.score > 50) { await connection.rollback(); return "invalid" as const }
      score = body.score
    }
    await connection.query("UPDATE judging_assignments SET score=?, feedback=?, sheet=?, review_date=? WHERE id=?", [score, body.feedback?.trim() || null, sheetJson, assignment.beverageType === "BEER" ? null : date, assignmentId])
    await connection.commit()
    return "updated" as const
  } catch (error) {
    await connection.rollback()
    throw error
  } finally { connection.release() }
}

export const listCompetitionJudgeAssignmentsPage = async (judgeId: string, competitionId: string, options: { page: number; size: number; search: string; direction: string; sort?: "name" | "entryId" }) => {
  const connection = await databasePool().getConnection()
  try {
    const competitions = await connection.query<Array<{ organizationId: string | null; organizationLocked: number | boolean | null; showJudgeNames: number | boolean }>>(
      `SELECT c.organization_id AS organizationId, o.locked AS organizationLocked, c.show_judge_names AS showJudgeNames FROM competitions c
       LEFT JOIN organizations o ON o.id=c.organization_id WHERE c.id=? LIMIT 1`, [competitionId],
    )
    if (!competitions.length) return "not-found" as const
    const competition = competitions[0]
    const users = await connection.query<Array<{
      isMaster: number | boolean
      isJudge: number | boolean
      locked: number | boolean
      hasMembership: number | boolean
      hasUnlockedMembership: number | boolean
    }>>(
      `SELECT u.locked,
         EXISTS(SELECT 1 FROM user_roles WHERE user_id=u.id AND role='MASTER') AS isMaster,
         EXISTS(SELECT 1 FROM organization_memberships WHERE user_id=? AND organization_id=? AND role='JUDGE') AS isJudge
         , EXISTS(SELECT 1 FROM organization_memberships WHERE user_id=u.id) AS hasMembership,
         EXISTS(SELECT 1 FROM organization_memberships om JOIN organizations member_org ON member_org.id=om.organization_id
                WHERE om.user_id=u.id AND member_org.locked=FALSE) AS hasUnlockedMembership
       FROM app_users u WHERE u.id=? LIMIT 1`, [judgeId, competition.organizationId, judgeId],
    )
    if (!users.length) return "unauthorized" as const
    const master = bool(users[0].isMaster)
    if (bool(users[0].locked) || (!master && bool(users[0].hasMembership) && !bool(users[0].hasUnlockedMembership))) {
      return "unauthorized" as const
    }
    if (!master && !userMatchesTenant(judgeId, competition.organizationId)) return "not-found" as const
    if (!master && bool(competition.organizationLocked)) return "not-found" as const
    if (!master && !bool(users[0].isJudge)) return "forbidden" as const
    const where = `e.competition_id=? AND a.judge_id=? AND e.disqualification_comment IS NULL AND LOWER(e.name) LIKE LOWER(?) AND NOT EXISTS(
      SELECT 1 FROM beer_entries own_entry JOIN beer_styles own_style ON own_style.id=own_entry.style_id
      JOIN style_categories own_category ON own_category.id=own_style.category_id
      WHERE own_entry.competition_id=e.competition_id AND own_entry.brewer_id=a.judge_id AND (
        (r.stage='OVERALL_FINAL' AND EXISTS(SELECT 1 FROM judging_round_entries re JOIN beer_entries re_entry ON re_entry.id=re.entry_id
          JOIN beer_styles re_style ON re_style.id=re_entry.style_id JOIN style_categories re_category ON re_category.id=re_style.category_id
          WHERE re.round_id=r.id AND re_entry.style_version_id=own_entry.style_version_id AND re_category.category_number=own_category.category_number)) OR
        (r.stage<>'OVERALL_FINAL' AND e.style_version_id=own_entry.style_version_id AND assigned_category.category_number=own_category.category_number)
      ))`
    const params = [competitionId, judgeId, `%${options.search.trim()}%`]
    const counts = await connection.query<Array<{ total: number | bigint }>>(
      `SELECT COUNT(*) AS total FROM judging_assignments a JOIN beer_entries e ON e.id=a.entry_id
       JOIN judging_rounds r ON r.id=a.round_id JOIN beer_styles assigned_style ON assigned_style.id=e.style_id
       JOIN style_categories assigned_category ON assigned_category.id=assigned_style.category_id WHERE ${where}`, params,
    )
    const totalItems = Number(counts[0]?.total ?? 0)
    const size = Math.max(1, Math.min(100, Math.trunc(options.size)))
    const page = normalizePageIndex(options.page)
    const order = options.direction.toLowerCase() === "desc" ? "DESC" : "ASC"
    const orderBy = options.sort === "entryId" ? "e.id" : "e.name"
    const tieBreaker = options.sort === "entryId" ? "e.id ASC" : `${javaUuidOrderSql("a.id")} ASC`
    const idRows = await connection.query<Array<{ id: string }>>(
      `SELECT a.id FROM judging_assignments a JOIN beer_entries e ON e.id=a.entry_id JOIN judging_rounds r ON r.id=a.round_id
       JOIN beer_styles assigned_style ON assigned_style.id=e.style_id JOIN style_categories assigned_category ON assigned_category.id=assigned_style.category_id
       WHERE ${where} ORDER BY ${orderBy} ${order}, ${tieBreaker} LIMIT ? OFFSET ?`, [...params, size, page * size],
    )
    const ids = idRows.map(({ id }) => id)
    if (!ids.length) return { items: [], page, size, totalItems, totalPages: Math.ceil(totalItems / size) } satisfies PagedList<JudgeAssignment>
    const placeholders = ids.map(() => "?").join(",")
    const rows = await connection.query<Array<{
      id: string; entryId: string; styleId: string; versionId: string; guidelineName: string; versionLabel: string; categoryNumber: number; categoryName: string; code: string; styleName: string;
      beverageType: JudgeAssignment["beverageType"]; abv: number | null; ibu: number | null; ebc: number | null; brewDate: string | Date | null; productionDate: string | Date | null;
      sweetness: JudgeAssignment["measurements"] extends infer M ? M extends { sweetness?: infer S } ? S : never : never; carbonation: JudgeAssignment["measurements"] extends infer M ? M extends { carbonation?: infer C } ? C : never : never;
      disqualificationComment: string | null; score: number | null; feedback: string | null; sheet: string | null; reviewDate: string | Date | null;
      roundId: string; roundName: string; stage: JudgingStage; roundClosed: number | boolean; siteName: string; displayName: string; judgeNumber: number | null;
      aroma: string | null; look: string | null; flavor: string | null; mouthfeel: string | null; examples: string | null; showJudgeNames: number | boolean;
    }>>(
      `SELECT a.id, e.id AS entryId, s.id AS styleId, v.id AS versionId, g.name AS guidelineName, v.label AS versionLabel,
         c.category_number AS categoryNumber, c.name AS categoryName, s.style_code AS code, s.name AS styleName, g.beverage_type AS beverageType,
         e.abv, e.ibu, e.ebc, e.brew_date AS brewDate, e.production_date AS productionDate, e.sweetness, e.carbonation,
         e.disqualification_comment AS disqualificationComment, a.score, a.feedback, a.sheet, a.review_date AS reviewDate,
         r.id AS roundId, r.name AS roundName, r.stage, r.closed AS roundClosed, site.name AS siteName,
         judge.display_name AS displayName, jn.judge_number AS judgeNumber, s.aroma, s.look, s.flavor, s.mouthfeel, s.examples,
         comp.show_judge_names AS showJudgeNames
       FROM judging_assignments a JOIN beer_entries e ON e.id=a.entry_id JOIN beer_styles s ON s.id=e.style_id
       JOIN style_categories c ON c.id=s.category_id JOIN style_guideline_versions v ON v.id=e.style_version_id
       JOIN style_guidelines g ON g.id=v.guideline_id JOIN judging_rounds r ON r.id=a.round_id JOIN judging_sites site ON site.id=r.site_id
       JOIN app_users judge ON judge.id=a.judge_id JOIN competitions comp ON comp.id=e.competition_id
       LEFT JOIN competition_judge_numbers jn ON jn.competition_id=e.competition_id AND jn.judge_id=a.judge_id
       WHERE a.id IN (${placeholders}) ORDER BY FIELD(a.id, ${placeholders})`, [...ids, ...ids],
    )
    const qualifications = await connection.query<Array<{ qualification: JudgeQualification }>>("SELECT qualification FROM user_judge_qualifications WHERE user_id=?", [judgeId])
    const effectiveQualifications: JudgeQualification[] = qualifications.map(({ qualification }) => qualification).filter((qualification) => qualification !== "NOT_CERTIFIED")
    if (!effectiveQualifications.length) effectiveQualifications.push("NOT_CERTIFIED")
    const fieldRows = await connection.query<Array<{ assignmentId: string; fieldId: string; fieldLabel: string; fieldType: EntryFieldValue["field"]["type"]; required: number | boolean; value: string | null; baseId: string | null; baseCategory: number | null; baseCode: string | null; baseName: string | null; baseVersion: string | null; baseAroma: string | null; baseLook: string | null; baseFlavor: string | null; baseMouthfeel: string | null; baseExamples: string | null }>>(
      `SELECT a.id AS assignmentId, f.field_id AS fieldId, f.label AS fieldLabel, f.field_type AS fieldType, f.is_required AS required,
         fv.field_value AS value, fv.base_style_id AS baseId, bc.category_number AS baseCategory, bs.style_code AS baseCode, bs.name AS baseName, bv.label AS baseVersion,
         bs.aroma AS baseAroma, bs.look AS baseLook, bs.flavor AS baseFlavor, bs.mouthfeel AS baseMouthfeel, bs.examples AS baseExamples
       FROM judging_assignments a JOIN beer_entries e ON e.id=a.entry_id JOIN beer_styles s ON s.id=e.style_id
       JOIN style_entry_fields f ON f.style_id=s.id LEFT JOIN beer_entry_field_values fv ON fv.entry_id=e.id AND fv.style_id=s.id AND fv.field_id=f.field_id
       LEFT JOIN beer_styles bs ON bs.id=fv.base_style_id LEFT JOIN style_categories bc ON bc.id=bs.category_id LEFT JOIN style_guideline_versions bv ON bv.id=bc.version_id
       WHERE a.id IN (${placeholders}) ORDER BY FIELD(a.id, ${placeholders}), f.field_order`, [...ids, ...ids],
    )
    const fieldsByAssignment = new Map<string, EntryFieldValue[]>()
    for (const row of fieldRows) {
      if (row.value === null && !row.baseId) continue
      const list = fieldsByAssignment.get(row.assignmentId) ?? []
      list.push({ field: { id: row.fieldId, label: row.fieldLabel, type: row.fieldType, required: bool(row.required) }, value: row.baseId ?? row.value,
        displayValue: row.baseId && row.baseCategory != null && row.baseCode && row.baseName && row.baseVersion ? `${entryStyleCode(row.baseCategory, row.baseCode)} · ${row.baseName} (${row.baseVersion})` : undefined })
      fieldsByAssignment.set(row.assignmentId, list)
    }
    const items = rows.map((row): JudgeAssignment => {
      let savedSheet: CompletedJudgeSheet | null = null
      try { savedSheet = row.sheet ? JSON.parse(row.sheet) as CompletedJudgeSheet : null } catch { savedSheet = null }
      const reviewDate = asDate(row.reviewDate)
      const baseProfile = fieldRows.find((field) => field.assignmentId === row.id && field.baseId && field.fieldType === "BASE_STYLE" && field.fieldLabel.trim().toLocaleLowerCase("nb-NO") === "grunnleggende stil")
      const profile = row.beverageType !== "BEER" ? null : baseProfile ? {
        aroma: baseProfile.baseAroma, look: baseProfile.baseLook, flavor: baseProfile.baseFlavor, mouthfeel: baseProfile.baseMouthfeel, examples: baseProfile.baseExamples,
      } : { aroma: row.aroma, look: row.look, flavor: row.flavor, mouthfeel: row.mouthfeel, examples: row.examples }
      const noProfile = !profile || Object.values(profile).every((value) => value == null)
      const judgeNumber = row.judgeNumber ?? 0
      return {
        id: row.id, entryId: row.entryId,
        style: { styleId: row.styleId, versionId: row.versionId, guidelineName: row.guidelineName, versionLabel: row.versionLabel, categoryNumber: row.categoryNumber, categoryName: row.categoryName, code: row.code, name: row.styleName },
        review: row.score == null ? null : { score: row.score, feedback: row.feedback, sheet: savedSheet, date: savedSheet?.date ?? reviewDate },
        round: { id: row.roundId, name: row.roundName, siteName: row.siteName, stage: row.stage, closed: bool(row.roundClosed) },
        beverageType: row.beverageType,
        judgeName: bool(row.showJudgeNames) ? row.displayName : `Anonymisert nr. ${String(judgeNumber).padStart(3, "0")}`,
        judgeQualifications: effectiveQualifications,
        styleProfile: noProfile ? null : profile,
        styleProfileSource: row.beverageType === "BEER" ? baseProfile ? `${entryStyleCode(baseProfile.baseCategory ?? row.categoryNumber, baseProfile.baseCode ?? row.code)} ${baseProfile.baseName ?? row.styleName}` : `${entryStyleCode(row.categoryNumber, row.code)} ${row.styleName}` : null,
        measurements: { abv: row.abv, ibu: row.ibu, ebc: row.ebc, brewDate: asDate(row.brewDate), productionDate: asDate(row.productionDate), sweetness: row.sweetness, carbonation: row.carbonation },
        customFields: fieldsByAssignment.get(row.id) ?? [],
        disqualificationComment: row.disqualificationComment,
      }
    })
    return { items, page, size, totalItems, totalPages: Math.ceil(totalItems / size) } satisfies PagedList<JudgeAssignment>
  } finally { connection.release() }
}

export const listCompetitionJudgeAssignments = async (judgeId: string, competitionId: string) => {
  const options = { size: 100, search: "", direction: "asc", sort: "entryId" as const }
  const firstPage = await listCompetitionJudgeAssignmentsPage(judgeId, competitionId, { ...options, page: 0 })
  if (typeof firstPage === "string") return firstPage

  const items = [...firstPage.items]
  for (let page = 1; page < firstPage.totalPages; page += 1) {
    const result = await listCompetitionJudgeAssignmentsPage(judgeId, competitionId, { ...options, page })
    if (typeof result === "string") return result
    items.push(...result.items)
  }
  return items
}

export const previewCompetitionResults = async (actorId: string, competitionId: string) => {
  const connection = await databasePool().getConnection()
  try {
    const access = await manageCompetition(connection, actorId, competitionId, false)
    if (access.type !== "ok") return access.type
    const entries = await connection.query<Array<{
      id: string; name: string; brewerId: string; breweryName: string | null; disqualificationComment: string | null
      styleId: string; versionId: string; guidelineName: string; versionLabel: string; categoryNumber: number
      categoryName: string; code: string; styleName: string
    }>>(
      `SELECT e.id, e.name, e.brewer_id AS brewerId, COALESCE(NULLIF(TRIM(u.brewery_name), ''), u.display_name) AS breweryName,
       e.disqualification_comment AS disqualificationComment, s.id AS styleId, e.style_version_id AS versionId,
       g.name AS guidelineName, v.label AS versionLabel, c.category_number AS categoryNumber, c.name AS categoryName,
       s.style_code AS code, s.name AS styleName FROM beer_entries e JOIN app_users u ON u.id=e.brewer_id
       JOIN beer_styles s ON s.id=e.style_id JOIN style_categories c ON c.id=s.category_id
       JOIN style_guideline_versions v ON v.id=e.style_version_id JOIN style_guidelines g ON g.id=v.guideline_id
       WHERE e.competition_id=? ORDER BY e.id`, [competitionId],
    )
    const rounds = await connection.query<Array<{ id: string; name: string; stage: JudgingStage; closed: number | boolean }>>(
      `SELECT id, name, stage, closed FROM judging_rounds WHERE competition_id=?
       ORDER BY CASE stage WHEN 'PRELIMINARY' THEN 0 WHEN 'CATEGORY_FINAL' THEN 1 WHEN 'OVERALL_FINAL' THEN 2 ELSE 3 END, name, id`, [competitionId],
    )
    const roundEntries = rounds.length ? await connection.query<Array<{ roundId: string; entryId: string }>>(
      `SELECT round_id AS roundId, entry_id AS entryId FROM judging_round_entries
       WHERE round_id IN (${rounds.map(() => "?").join(",")}) ORDER BY round_id, entry_id`, rounds.map(({ id }) => id),
    ) : []
    const assignments = rounds.length ? await connection.query<Array<{ roundId: string; entryId: string; judgeId: string; score: number | null }>>(
      `SELECT a.round_id AS roundId, a.entry_id AS entryId, a.judge_id AS judgeId, a.score FROM judging_assignments a
       JOIN beer_entries e ON e.id=a.entry_id WHERE e.competition_id=? AND a.round_id IN (${rounds.map(() => "?").join(",")})`,
      [competitionId, ...rounds.map(({ id }) => id)],
    ) : []
    const entryById = new Map(entries.map((entry) => [entry.id, entry]))
    const roundById = new Map(rounds.map((round) => [round.id, round]))
    const entryIdsByRound = new Map<string, string[]>()
    for (const item of roundEntries) entryIdsByRound.set(item.roundId, [...(entryIdsByRound.get(item.roundId) ?? []), item.entryId])
    const brewersByCategory = new Map<string, Set<string>>()
    for (const entry of entries) {
      const key = `${entry.versionId}:${entry.categoryNumber}`
      brewersByCategory.set(key, (brewersByCategory.get(key) ?? new Set()).add(entry.brewerId))
    }
    const relevantCategories = (entryId: string, roundId: string) => {
      const round = roundById.get(roundId)!
      const ids = round.stage === "OVERALL_FINAL" ? entryIdsByRound.get(roundId) ?? [] : [entryId]
      return new Set(ids.map((id) => entryById.get(id)).filter((entry): entry is NonNullable<typeof entry> => !!entry).map((entry) => `${entry.versionId}:${entry.categoryNumber}`))
    }
    const ineligible = (entryId: string, roundId: string, judgeId: string) => {
      return [...relevantCategories(entryId, roundId)].some((key) => brewersByCategory.get(key)?.has(judgeId))
    }
    const scoredRows = (entryId: string) => assignments.filter((assignment) => assignment.entryId === entryId && assignment.score != null &&
      !!roundById.get(assignment.roundId)?.closed && !ineligible(entryId, assignment.roundId, assignment.judgeId))
    const makeResult = (entry: (typeof entries)[number], scores: number[], rank: number, stage: JudgingStage | null): RankedBeerResult => ({
      entryId: entry.id, rank, name: entry.name, breweryName: entry.breweryName, averageScore: Math.floor((scores.reduce((total, score) => total + score, 0) * 100 + Math.floor(scores.length / 2)) / scores.length) / 100,
      reviewCount: scores.length, judgingStage: stage,
      style: { styleId: entry.styleId, versionId: entry.versionId, guidelineName: entry.guidelineName, versionLabel: entry.versionLabel, categoryNumber: entry.categoryNumber, categoryName: entry.categoryName, code: entry.code, name: entry.styleName },
    })
    const activeEntries = entries.filter((entry) => !entry.disqualificationComment)
    const rankedRows = activeEntries.flatMap((entry) => {
      const completed = scoredRows(entry.id)
      if (!completed.length) return []
      const stage = completed.map(({ roundId }) => roundById.get(roundId)!.stage).sort((a, b) => ["PRELIMINARY", "CATEGORY_FINAL", "OVERALL_FINAL"].indexOf(b) - ["PRELIMINARY", "CATEGORY_FINAL", "OVERALL_FINAL"].indexOf(a))[0]
      const scores = completed.filter(({ roundId }) => roundById.get(roundId)!.stage === stage).map(({ score }) => score!)
      return [{ entry, stage, scores, total: scores.reduce((sum, score) => sum + score, 0) }]
    }).sort((a, b) => ["PRELIMINARY", "CATEGORY_FINAL", "OVERALL_FINAL"].indexOf(b.stage) - ["PRELIMINARY", "CATEGORY_FINAL", "OVERALL_FINAL"].indexOf(a.stage) || b.total * a.scores.length - a.total * b.scores.length || compareUuid(a.entry.id, b.entry.id))
    let rank = 0
    const results = rankedRows.map((row, index) => {
      const previous = rankedRows[index - 1]
      if (!previous || previous.stage !== row.stage || previous.total * row.scores.length !== row.total * previous.scores.length) rank = index + 1
      return makeResult(row.entry, row.scores, rank, row.stage)
    })
    const roundResults = rounds.map((round) => {
      const rows = activeEntries.flatMap((entry) => {
        const scores = assignments.filter((assignment) => assignment.entryId === entry.id && assignment.roundId === round.id && assignment.score != null && !ineligible(entry.id, round.id, assignment.judgeId)).map(({ score }) => score!)
        return scores.length ? [{ entry, scores, total: scores.reduce((sum, score) => sum + score, 0) }] : []
      }).sort((a, b) => b.total * a.scores.length - a.total * b.scores.length || compareUuid(a.entry.id, b.entry.id))
      let roundRank = 0
      const roundRanked = rows.map((row, index) => {
        const previous = rows[index - 1]
        if (!previous || previous.total * row.scores.length !== row.total * previous.scores.length) roundRank = index + 1
        return makeResult(row.entry, row.scores, roundRank, round.stage)
      })
      return { id: round.id, name: round.name, stage: round.stage, closed: bool(round.closed), results: roundRanked }
    })
    return {
      results,
      unscoredEntries: activeEntries.length - rankedRows.length,
      pendingReviews: assignments.filter(({ entryId, score }) => score == null && entryById.get(entryId)?.disqualificationComment === null).length,
      rounds: roundResults,
    } satisfies CompetitionResultsPreview
  } finally { connection.release() }
}

export const publishCompetitionResults = async (actorId: string, competitionId: string) => {
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const access = await manageCompetition(connection, actorId, competitionId, true)
    if (access.type !== "ok") { await connection.rollback(); return access.type }
    if (access.competition.status !== "JUDGING") { await connection.rollback(); return "conflict" as const }
    const preview = await previewCompetitionResults(actorId, competitionId)
    if (typeof preview === "string") { await connection.rollback(); return preview }
    if (preview.results.length === 0) { await connection.rollback(); return "conflict" as const }
    const entryIds = preview.results.map(({ entryId }) => entryId)
    const entryRows = await connection.query<Array<{ id: string; brewerId: string; breweryName: string | null }>>(
      `SELECT e.id, e.brewer_id AS brewerId, COALESCE(NULLIF(TRIM(u.brewery_name), ''), u.display_name) AS breweryName
       FROM beer_entries e JOIN app_users u ON u.id=e.brewer_id WHERE e.competition_id=? AND e.id IN (${entryIds.map(() => "?").join(",")})`,
      [competitionId, ...entryIds],
    )
    const entries = new Map(entryRows.map((entry) => [entry.id, entry]))
    const now = new Date()
    const publications = await connection.query<Array<{ id: string }>>(
      "SELECT id FROM competition_result_publications WHERE competition_id=? LIMIT 1 FOR UPDATE", [competitionId],
    )
    let publicationId: string
    if (publications[0]) {
      publicationId = publications[0].id
      await connection.query("DELETE FROM competition_result_rows WHERE publication_id=?", [publicationId])
      await connection.query("UPDATE competition_result_publications SET published_at=?, unscored_entries=? WHERE id=?",
        [now, preview.unscoredEntries, publicationId])
    } else {
      publicationId = randomUUID()
      await connection.query("INSERT INTO competition_result_publications (id, competition_id, published_at, unscored_entries) VALUES (?, ?, ?, ?)",
        [publicationId, competitionId, now, preview.unscoredEntries])
    }
    const rowIdByEntry = new Map<string, string>()
    for (const result of preview.results) {
      const entry = entries.get(result.entryId)
      if (!entry) { await connection.rollback(); return "conflict" as const }
      const id = randomUUID()
      rowIdByEntry.set(result.entryId, id)
      await connection.query(
        `INSERT INTO competition_result_rows
         (id, publication_id, entry_id, brewer_id, placing, entry_name, brewery_name, disqualified, average_score, review_count,
          style_id, style_version_id, guideline_name, version_label, category_number, category_name, style_code, style_name, judging_stage)
         VALUES (?, ?, ?, ?, ?, ?, ?, FALSE, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, publicationId, result.entryId, entry.brewerId, result.rank, result.name, result.breweryName,
          result.averageScore, result.reviewCount, result.style.styleId, result.style.versionId, result.style.guidelineName,
          result.style.versionLabel, result.style.categoryNumber, result.style.categoryName, result.style.code,
          result.style.name, result.judgingStage ?? null],
      )
    }
    const reviewRows = await connection.query<Array<{
      id: string; entryId: string; judgeId: string; score: number | null; feedback: string | null; sheet: string | null
      reviewDate: string | Date | null; roundId: string; roundName: string; stage: JudgingStage; judgeName: string; judgeNumber: number | null
    }>>(
      `SELECT a.id, a.entry_id AS entryId, a.judge_id AS judgeId, a.score, a.feedback, a.sheet, a.review_date AS reviewDate,
       r.id AS roundId, r.name AS roundName, r.stage, u.display_name AS judgeName, jn.judge_number AS judgeNumber
       FROM judging_assignments a JOIN judging_rounds r ON r.id=a.round_id JOIN app_users u ON u.id=a.judge_id
       LEFT JOIN competition_judge_numbers jn ON jn.competition_id=r.competition_id AND jn.judge_id=a.judge_id
       WHERE r.competition_id=? AND r.closed=TRUE AND a.score IS NOT NULL`, [competitionId],
    )
    reviewRows.sort((a, b) => a.entryId.localeCompare(b.entryId) || compareUuid(a.id, b.id))
    const allEntries = await connection.query<Array<{ id: string; brewerId: string; versionId: string; categoryNumber: number }>>(
      `SELECT e.id, e.brewer_id AS brewerId, e.style_version_id AS versionId, c.category_number AS categoryNumber
       FROM beer_entries e JOIN beer_styles s ON s.id=e.style_id JOIN style_categories c ON c.id=s.category_id WHERE e.competition_id=?`, [competitionId],
    )
    const finalRoundIds = [...new Set(reviewRows.filter(({ stage }) => stage === "OVERALL_FINAL").map(({ roundId }) => roundId))]
    const finalEntries = finalRoundIds.length ? await connection.query<Array<{ roundId: string; entryId: string }>>(
      `SELECT round_id AS roundId, entry_id AS entryId FROM judging_round_entries
       WHERE round_id IN (${finalRoundIds.map(() => "?").join(",")}) ORDER BY round_id, entry_id`, finalRoundIds,
    ) : []
    const categoryByEntry = new Map(allEntries.map((entry) => [entry.id, `${entry.versionId}:${entry.categoryNumber}`]))
    const categoriesByFinal = new Map<string, Set<string>>()
    for (const row of finalEntries) {
      const category = categoryByEntry.get(row.entryId)
      if (category) categoriesByFinal.set(row.roundId, (categoriesByFinal.get(row.roundId) ?? new Set()).add(category))
    }
    const reviewsByEntry = new Map<string, typeof reviewRows>()
    for (const review of reviewRows) {
      if (!rowIdByEntry.has(review.entryId)) continue
      const category = categoryByEntry.get(review.entryId)
      const eligibleCategories = review.stage === "OVERALL_FINAL" ? categoriesByFinal.get(review.roundId) ?? new Set<string>() : new Set(category ? [category] : [])
      if ([...eligibleCategories].some((key) => allEntries.some((entry) => entry.brewerId === review.judgeId && `${entry.versionId}:${entry.categoryNumber}` === key))) continue
      reviewsByEntry.set(review.entryId, [...(reviewsByEntry.get(review.entryId) ?? []), review])
    }
    for (const [entryId, reviews] of reviewsByEntry) {
      const rowId = rowIdByEntry.get(entryId)!
      for (const [reviewOrder, review] of reviews.entries()) await connection.query(
        `INSERT INTO competition_result_reviews
         (result_id, review_order, score, feedback, round_name, sheet, review_date, round_id, round_stage, judge_name, judge_number)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [rowId, reviewOrder, review.score, review.feedback, review.roundName, review.sheet, asDate(review.reviewDate),
          review.roundId, review.stage, review.judgeName, review.judgeNumber],
      )
    }
    await connection.commit()
    return "published" as const
  } catch (error) {
    await connection.rollback()
    throw error
  } finally { connection.release() }
}

export const getPublishedCompetitionResults = async (actorId: string, competitionId: string, includeResults: boolean, language: "nb" | "en") => {
  const connection = await databasePool().getConnection()
  try {
    const actors = await connection.query<Array<{ id: string; locked: number | boolean; isBrewer: number | boolean }>>(
      `SELECT u.id, u.locked, (EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND r.role='BREWER') OR
       EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND r.role='MASTER')) AS isBrewer FROM app_users u WHERE u.id=? LIMIT 1`, [actorId],
    )
    if (!actors.length) return "unauthorized" as const
    if (bool(actors[0].locked)) return "unauthorized" as const
    if (!await actorSessionAllowed(connection, actorId)) return "unauthorized" as const
    const competitions = await connection.query<Array<{ organizationId: string | null; locked: number | boolean | null; openToAll: number | boolean; shareCategories: number | boolean; showJudgeNames: number | boolean }>>(
      `SELECT c.organization_id AS organizationId, o.locked, c.open_to_all_brewers AS openToAll,
       c.share_category_reviews AS shareCategories, c.show_judge_names AS showJudgeNames
       FROM competitions c LEFT JOIN organizations o ON o.id=c.organization_id WHERE c.id=? LIMIT 1`, [competitionId],
    )
    const competition = competitions[0]
    if (!competition) return "not-found" as const
    const masters = await connection.query<Array<{ id: string }>>("SELECT user_id AS id FROM user_roles WHERE user_id=? AND role='MASTER' LIMIT 1", [actorId])
    const master = masters.length > 0
    if (!master && !userMatchesTenant(actorId, competition.organizationId)) return "not-found" as const
    if (bool(competition.locked)) return "not-found" as const
    if (!master && !bool(competition.openToAll)) {
      const memberships = competition.organizationId ? await connection.query<Array<{ id: string }>>(
        "SELECT user_id AS id FROM organization_memberships WHERE user_id=? AND organization_id=? LIMIT 1", [actorId, competition.organizationId],
      ) : []
      if (!memberships.length) return "not-found" as const
    }
    const brewerId = bool(actors[0].isBrewer) ? actorId : null
    const publications = await connection.query<Array<{ id: string; publishedAt: string | Date; unscoredEntries: number }>>(
      "SELECT id, published_at AS publishedAt, unscored_entries AS unscoredEntries FROM competition_result_publications WHERE competition_id=? LIMIT 1", [competitionId],
    )
    const publication = publications[0]
    const rows = publication ? await connection.query<Array<{
      id: string; entryId: string; brewerId: string; rank: number; name: string; breweryName: string | null; averageScore: number
      reviewCount: number; judgingStage: JudgingStage | null; styleId: string; versionId: string; guidelineName: string
      versionLabel: string; categoryNumber: number; categoryName: string; code: string; styleName: string
    }>>(
      `SELECT id, entry_id AS entryId, brewer_id AS brewerId, placing AS rank, entry_name AS name, brewery_name AS breweryName,
       average_score AS averageScore, review_count AS reviewCount, judging_stage AS judgingStage, style_id AS styleId,
       style_version_id AS versionId, guideline_name AS guidelineName, version_label AS versionLabel,
       category_number AS categoryNumber, category_name AS categoryName, style_code AS code, style_name AS styleName
       FROM competition_result_rows WHERE publication_id=? AND disqualified=FALSE ORDER BY placing`, [publication.id],
    ) : []
    sortPublishedRows(rows)
    const makeResult = (row: (typeof rows)[number], rank: number, averageScore = Number(row.averageScore), reviewCount = Number(row.reviewCount), stage = row.judgingStage): RankedBeerResult => ({
      entryId: row.entryId, rank, name: row.name, breweryName: row.breweryName, averageScore, reviewCount, judgingStage: stage,
      style: { styleId: row.styleId, versionId: row.versionId, guidelineName: row.guidelineName, versionLabel: row.versionLabel, categoryNumber: row.categoryNumber, categoryName: row.categoryName, code: row.code, name: row.styleName },
    })
    let currentRank = 0
    const results = includeResults ? rows.map((row, index) => {
      if (!rows[index - 1] || rows[index - 1].rank !== row.rank) currentRank = index + 1
      return makeResult(row, currentRank)
    }) : []
    const ownEntryIds = brewerId ? rows.filter(({ brewerId: owner }) => owner === brewerId).map(({ entryId }) => entryId) : []
    const rawReviews = rows.length ? await connection.query<Array<{
      resultId: string; roundId: string | null; roundName: string | null; stage: JudgingStage | null; score: number; feedback: string | null
      sheet: string | null; reviewDate: string | Date | null; judgeName: string | null; judgeNumber: number | null; reviewOrder: number
    }>>(
      `SELECT rv.result_id AS resultId, rv.round_id AS roundId, rv.round_name AS roundName, rv.round_stage AS stage, rv.score,
       rv.feedback, rv.sheet, rv.review_date AS reviewDate, rv.judge_name AS judgeName, rv.judge_number AS judgeNumber,
       rv.review_order AS reviewOrder FROM competition_result_reviews rv JOIN competition_result_rows r ON r.id=rv.result_id
       WHERE r.publication_id=? AND r.disqualified=FALSE ORDER BY rv.review_order`, [publication.id],
    ) : []
    const reviewsByEntry = new Map<string, typeof rawReviews>()
    const parsedReviewsByKey = new Map<string, PublishedJudgeReview>()
    const anonymous = language === "en" ? "Anonymous no." : "Anonymisert nr. "
    for (const review of rawReviews) {
      const row = rows.find(({ id }) => id === review.resultId)
      if (!row) continue
      let sheet: PublishedJudgeReview["sheet"] = null
      try { sheet = review.sheet ? JSON.parse(review.sheet) as PublishedJudgeReview["sheet"] : null } catch { sheet = null }
      const fallbackNumber = review.judgeNumber ?? review.reviewOrder + 1
      const published: PublishedJudgeReview = {
        score: review.score, feedback: review.feedback, roundName: review.roundName, sheet,
        date: sheet?.date ?? asDate(review.reviewDate),
        judgeLabel: bool(competition.showJudgeNames) && review.judgeName?.trim() ? review.judgeName : `${anonymous}${String(fallbackNumber).padStart(3, "0")}`,
      }
      parsedReviewsByKey.set(`${review.resultId}:${review.reviewOrder}`, published)
      if (review.roundName) reviewsByEntry.set(row.entryId, [...(reviewsByEntry.get(row.entryId) ?? []), review])
    }
    const categories = new Set<string>()
    if (brewerId) {
      const usedCategories = await connection.query<Array<{ versionId: string; categoryNumber: number }>>(
        `SELECT DISTINCT e.style_version_id AS versionId, c.category_number AS categoryNumber FROM beer_entries e
         JOIN beer_styles s ON s.id=e.style_id JOIN style_categories c ON c.id=s.category_id
         WHERE e.competition_id=? AND e.brewer_id=?`, [competitionId, brewerId],
      )
      for (const category of usedCategories) categories.add(`${category.versionId}:${category.categoryNumber}`)
    }
    const roundMap = new Map<string, { id: string; name: string; stage: JudgingStage | null; rows: Map<string, { row: (typeof rows)[number]; reviews: (typeof rawReviews)[number][] }> }>()
    for (const review of rawReviews) {
      if (!review.roundName) continue
      const row = rows.find(({ id }) => id === review.resultId)
      if (!row) continue
      const id = review.roundId ?? `legacy:${review.roundName}`
      const group = roundMap.get(id) ?? { id, name: review.roundName, stage: review.stage, rows: new Map() }
      const entry = group.rows.get(row.entryId) ?? { row, reviews: [] }
      entry.reviews.push(review); group.rows.set(row.entryId, entry); roundMap.set(id, group)
    }
    const publishedRounds: PublishedRoundResults[] = [...roundMap.values()].sort((a, b) =>
      (a.stage === null ? -1 : allStages.indexOf(a.stage)) - (b.stage === null ? -1 : allStages.indexOf(b.stage)) ||
      compareText(a.name, b.name) || compareText(a.id, b.id),
    ).map((group) => {
      const ranked = [...group.rows.values()].map((item) => ({ ...item, total: item.reviews.reduce((sum, review) => sum + review.score, 0) }))
        .sort((a, b) => b.total * a.reviews.length - a.total * b.reviews.length || compareUuid(a.row.entryId, b.row.entryId))
      let rank = 0
      const rankedResults: RankedBeerResult[] = []
      const mine: OwnBeerResult[] = []
      const shared: OwnBeerResult[] = []
      ranked.forEach((item, index) => {
        const previous = ranked[index - 1]
        if (!previous || previous.total * item.reviews.length !== item.total * previous.reviews.length) rank = index + 1
        const result = makeResult(item.row, rank, Math.floor((item.total * 100 + Math.floor(item.reviews.length / 2)) / item.reviews.length) / 100, item.reviews.length, group.stage)
        if (includeResults || group.id.startsWith("legacy:")) rankedResults.push(result)
        const isOwn = !!brewerId && item.row.brewerId === brewerId
        const isShared = !!brewerId && categories.has(`${item.row.versionId}:${item.row.categoryNumber}`)
        const reviews = item.reviews.map((review) => parsedReviewsByKey.get(`${item.row.id}:${review.reviewOrder}`)!).filter(Boolean)
        if (isOwn) mine.push({ result, reviews })
        else if (isShared && bool(competition.shareCategories)) shared.push({ result, reviews })
      })
      return { id: group.id, name: group.name, stage: group.stage, results: rankedResults, myResults: mine, categoryReviews: shared, resultCount: ranked.length }
    })
    const hasJudgeSheets = rawReviews.some(({ sheet }) => sheet != null)
    let closedRounds: ClosedRoundResults[] = []
    if (brewerId && categories.size) {
      const publishedIds = [...roundMap.keys()].filter((id) => !id.startsWith("legacy:"))
      const closed = await connection.query<Array<{ id: string; name: string; stage: JudgingStage }>>(
        `SELECT id, name, stage FROM judging_rounds WHERE competition_id=? AND closed=TRUE
         ORDER BY CASE stage WHEN 'PRELIMINARY' THEN 0 WHEN 'CATEGORY_FINAL' THEN 1 WHEN 'OVERALL_FINAL' THEN 2 ELSE 3 END, name, id`, [competitionId],
      )
      const missingRounds = closed.filter(({ id }) => !publishedIds.includes(id))
      if (missingRounds.length) {
        const current = await connection.query<Array<{
          id: string; brewerId: string; disqualified: string | null; styleId: string; versionId: string; guidelineName: string
          versionLabel: string; categoryNumber: number; categoryName: string; code: string; styleName: string; name: string; breweryName: string
        }>>(
          `SELECT e.id, e.brewer_id AS brewerId, e.disqualification_comment AS disqualified, s.id AS styleId,
           e.style_version_id AS versionId, g.name AS guidelineName, v.label AS versionLabel, c.category_number AS categoryNumber,
           c.name AS categoryName, s.style_code AS code, s.name AS styleName, e.name,
           COALESCE(NULLIF(TRIM(u.brewery_name), ''), u.display_name) AS breweryName
           FROM beer_entries e JOIN app_users u ON u.id=e.brewer_id JOIN beer_styles s ON s.id=e.style_id
           JOIN style_categories c ON c.id=s.category_id JOIN style_guideline_versions v ON v.id=e.style_version_id
           JOIN style_guidelines g ON g.id=v.guideline_id WHERE e.competition_id=?`, [competitionId],
        )
        const active = current.filter(({ disqualified }) => !disqualified)
        const currentById = new Map(current.map((entry) => [entry.id, entry]))
        const ids = missingRounds.map(({ id }) => id)
        const allReviewRows = await connection.query<Array<{
          id: string; roundId: string; entryId: string; judgeId: string; score: number | null; feedback: string | null; sheet: string | null
          reviewDate: string | Date | null; judgeName: string; judgeNumber: number | null
        }>>(
          `SELECT a.id, a.round_id AS roundId, a.entry_id AS entryId, a.judge_id AS judgeId, a.score, a.feedback, a.sheet,
           a.review_date AS reviewDate, u.display_name AS judgeName, jn.judge_number AS judgeNumber
           FROM judging_assignments a JOIN app_users u ON u.id=a.judge_id
           LEFT JOIN competition_judge_numbers jn ON jn.competition_id=? AND jn.judge_id=a.judge_id
           WHERE a.round_id IN (${ids.map(() => "?").join(",")}) AND a.score IS NOT NULL`, [competitionId, ...ids],
        )
        allReviewRows.sort((first, second) => compareUuid(first.entryId, second.entryId) || compareUuid(first.id, second.id))
        const overallIds = missingRounds.filter(({ stage }) => stage === "OVERALL_FINAL").map(({ id }) => id)
        const overallEntries = overallIds.length ? await connection.query<Array<{ roundId: string; entryId: string }>>(
          `SELECT round_id AS roundId, entry_id AS entryId FROM judging_round_entries
           WHERE round_id IN (${overallIds.map(() => "?").join(",")}) ORDER BY round_id, entry_id`, overallIds,
        ) : []
        const overallCategories = new Map<string, Set<string>>()
        for (const item of overallEntries) {
          const entry = currentById.get(item.entryId)
          if (entry) overallCategories.set(item.roundId, (overallCategories.get(item.roundId) ?? new Set()).add(`${entry.versionId}:${entry.categoryNumber}`))
        }
        const visible = active.filter(({ versionId, categoryNumber }) => categories.has(`${versionId}:${categoryNumber}`))
        const anonymous = language === "en" ? "Anonymous no." : "Anonymisert nr. "
        closedRounds = missingRounds.flatMap((round): ClosedRoundResults[] => {
          const candidates = round.stage === "OVERALL_FINAL" ? active : visible
          const ranked = candidates.flatMap((entry) => {
            const scored = allReviewRows.filter((review) => {
              if (review.entryId !== entry.id || review.roundId !== round.id) return false
              const keys = round.stage === "OVERALL_FINAL" ? overallCategories.get(round.id) ?? new Set<string>() : new Set([`${entry.versionId}:${entry.categoryNumber}`])
              return ![...keys].some((key) => current.some((entrant) => entrant.brewerId === review.judgeId && `${entrant.versionId}:${entrant.categoryNumber}` === key))
            })
            if (!scored.length) return []
            return [{ entry, scored, total: scored.reduce((sum, review) => sum + review.score!, 0) }]
          }).sort((a, b) => b.total * a.scored.length - a.total * b.scored.length || compareUuid(a.entry.id, b.entry.id))
          let rank = 0
          const resultRows: RankedBeerResult[] = []
          const myResults: OwnBeerResult[] = []
          const categoryReviews: OwnBeerResult[] = []
          ranked.forEach((item, index) => {
            const previous = ranked[index - 1]
            if (!previous || previous.total * item.scored.length !== item.total * previous.scored.length) rank = index + 1
            const snapshotLike = { ...item.entry, entryId: item.entry.id, rank: 0, averageScore: 0, reviewCount: 0, judgingStage: round.stage }
            const result = makeResult(snapshotLike, rank, Math.floor((item.total * 100 + Math.floor(item.scored.length / 2)) / item.scored.length) / 100, item.scored.length, round.stage)
            resultRows.push(result)
            const reviewsForResult = item.scored.map((review, reviewIndex): PublishedJudgeReview => {
              let sheet: PublishedJudgeReview["sheet"] = null
              try { sheet = review.sheet ? JSON.parse(review.sheet) as PublishedJudgeReview["sheet"] : null } catch { sheet = null }
              const fallbackNumber = review.judgeNumber ?? reviewIndex + 1
              return { score: review.score!, feedback: review.feedback, roundName: round.name, sheet, date: sheet?.date ?? asDate(review.reviewDate), judgeLabel: bool(competition.showJudgeNames) && review.judgeName.trim() ? review.judgeName : `${anonymous}${String(fallbackNumber).padStart(3, "0")}` }
            })
            if (item.entry.brewerId === brewerId) myResults.push({ result, reviews: reviewsForResult })
            else if (bool(competition.shareCategories) && categories.has(`${item.entry.versionId}:${item.entry.categoryNumber}`)) categoryReviews.push({ result, reviews: reviewsForResult })
          })
          return ranked.length ? [{ roundId: round.id, roundName: round.name, stage: round.stage, results: resultRows, myResults, categoryReviews }] : []
        })
      }
    }
    return { publishedAt: publication ? publication.publishedAt instanceof Date ? publication.publishedAt.toISOString() : publication.publishedAt : null,
      results, unscoredEntries: publication?.unscoredEntries ?? 0, ownEntryIds, hasJudgeSheets, closedRounds, publishedRounds } satisfies PublishedCompetitionResults
  } finally { connection.release() }
}

export const getCompetitionJudgingWorkspace = async (actorId: string, competitionId: string) => {
  const connection = await databasePool().getConnection()
  try {
    const access = await manageCompetition(connection, actorId, competitionId)
    if (access.type !== "ok") return access.type
    const entryRows = await connection.query<Array<{ id: string; name: string; brewerId: string; versionId: string; categoryNumber: number; categoryName: string; disqualificationComment: string | null; styleId: string; code: string; styleName: string; guidelineName: string; versionLabel: string }>>(
      `SELECT e.id, e.name, e.brewer_id AS brewerId, e.style_version_id AS versionId, c.category_number AS categoryNumber,
         c.name AS categoryName, e.disqualification_comment AS disqualificationComment, s.id AS styleId,
         s.style_code AS code, s.name AS styleName, g.name AS guidelineName, v.label AS versionLabel
       FROM beer_entries e JOIN beer_styles s ON s.id=e.style_id JOIN style_categories c ON c.id=s.category_id
       JOIN style_guideline_versions v ON v.id=e.style_version_id JOIN style_guidelines g ON g.id=v.guideline_id
       WHERE e.competition_id=? ORDER BY e.name, e.id`, [competitionId],
    )
    const judgeRows = await connection.query<Array<{ id: string; name: string; judgeNumber: number | null }>>(
      `SELECT u.id, u.display_name AS name, n.judge_number AS judgeNumber FROM app_users u
       JOIN organization_memberships m ON m.user_id=u.id AND m.organization_id=? AND m.role='JUDGE'
       LEFT JOIN competition_judge_numbers n ON n.competition_id=? AND n.judge_id=u.id
       WHERE u.judge_active=TRUE ORDER BY u.display_name, u.id`, [access.competition.organizationId, competitionId],
    )
    const siteRows = await connection.query<Array<{ id: string; versionId: string; categoryNumber: number; name: string; judgeId: string | null }>>(
      `SELECT s.id, s.version_id AS versionId, s.category_number AS categoryNumber, s.name, sj.judge_id AS judgeId
       FROM judging_sites s LEFT JOIN judging_site_judges sj ON sj.site_id=s.id WHERE s.competition_id=? ORDER BY s.name, s.id, sj.judge_id`, [competitionId],
    )
    const roundRows = await connection.query<Array<{ id: string; siteId: string; stage: JudgingStage; name: string; closed: number | boolean; panelManaged: number | boolean; panelId: string | null }>>(
      `SELECT id, site_id AS siteId, stage, name, closed, panel_managed AS panelManaged, panel_id AS panelId FROM judging_rounds
       WHERE competition_id=? ORDER BY CASE stage WHEN 'PRELIMINARY' THEN 0 WHEN 'CATEGORY_FINAL' THEN 1 WHEN 'OVERALL_FINAL' THEN 2 ELSE 3 END, name, id`, [competitionId],
    )
    const roundIds = roundRows.map(({ id }) => id)
    const placeholders = roundIds.map(() => "?").join(",")
    const roundEntries = roundIds.length ? await connection.query<Array<{ roundId: string; entryId: string }>>(
      `SELECT round_id AS roundId, entry_id AS entryId FROM judging_round_entries
       WHERE round_id IN (${placeholders}) ORDER BY round_id, entry_id`, roundIds,
    ) : []
    const panelSnapshot = roundIds.length ? await connection.query<Array<{ roundId: string; judgeId: string }>>(
      `SELECT round_id AS roundId, judge_id AS judgeId FROM judging_round_panel_members WHERE round_id IN (${placeholders}) ORDER BY member_position`, roundIds,
    ) : []
    const assignments = roundIds.length ? await connection.query<Array<{ id: string; roundId: string; entryId: string; judgeId: string; judgeName: string; judgeNumber: number | null; score: number | null; feedback: string | null; sheet: string | null; reviewDate: string | Date | null }>>(
      `SELECT a.id, a.round_id AS roundId, a.entry_id AS entryId, a.judge_id AS judgeId, u.display_name AS judgeName,
         jn.judge_number AS judgeNumber, a.score, a.feedback, a.sheet, a.review_date AS reviewDate
       FROM judging_assignments a JOIN app_users u ON u.id=a.judge_id
       LEFT JOIN competition_judge_numbers jn ON jn.competition_id=? AND jn.judge_id=a.judge_id
       WHERE a.round_id IN (${placeholders})`, [competitionId, ...roundIds],
    ) : []
    const panelRows = await connection.query<Array<{ id: string; siteId: string | null; name: string; judgeId: string | null }>>(
      `SELECT p.id, p.site_id AS siteId, p.name, m.judge_id AS judgeId FROM judging_panels p
       LEFT JOIN judging_panel_members m ON m.panel_id=p.id WHERE p.competition_id=? ORDER BY p.name, p.id, m.member_position`, [competitionId],
    )
    const judgeNameById = new Map(judgeRows.map(({ id, name }) => [id, name]))
    const entryById = new Map(entryRows.map((entry) => [entry.id, entry]))
    const siteJudges = new Map<string, string[]>()
    for (const site of siteRows) {
      const list = siteJudges.get(site.id) ?? []
      if (site.judgeId) list.push(site.judgeId)
      siteJudges.set(site.id, list)
    }
    const sites: JudgingSite[] = [...new Map(siteRows.map((row) => [row.id, { id: row.id, versionId: row.versionId, categoryNumber: row.categoryNumber, name: row.name, judgeIds: siteJudges.get(row.id) ?? [] }])).values()]
    const entryIdsByRound = new Map<string, string[]>()
    for (const row of roundEntries) entryIdsByRound.set(row.roundId, [...(entryIdsByRound.get(row.roundId) ?? []), row.entryId])
    const panelIdsByRound = new Map<string, string[]>()
    for (const row of panelSnapshot) panelIdsByRound.set(row.roundId, [...(panelIdsByRound.get(row.roundId) ?? []), row.judgeId])
    const categoryKey = (versionId: string, categoryNumber: number) => `${versionId}:${categoryNumber}`
    const brewerIdsByCategory = new Map<string, Set<string>>()
    for (const entry of entryRows) {
      const key = categoryKey(entry.versionId, entry.categoryNumber)
      const brewers = brewerIdsByCategory.get(key) ?? new Set<string>()
      brewers.add(entry.brewerId)
      brewerIdsByCategory.set(key, brewers)
    }
    const roundById = new Map(roundRows.map((round) => [round.id, round]))
    const categoriesForRound = (roundId: string, entryId: string) => {
      const round = roundById.get(roundId)
      if (round?.stage === "OVERALL_FINAL") return new Set((entryIdsByRound.get(roundId) ?? []).map((id) => entryById.get(id)).filter((entry): entry is NonNullable<typeof entry> => !!entry).map((entry) => categoryKey(entry.versionId, entry.categoryNumber)))
      const entry = entryById.get(entryId)
      return new Set(entry ? [categoryKey(entry.versionId, entry.categoryNumber)] : [])
    }
    const isIneligible = (roundId: string, entryId: string, judgeId: string) => [...categoriesForRound(roundId, entryId)].some((key) => brewerIdsByCategory.get(key)?.has(judgeId))
    const roundInfoById = new Map<string, JudgingRoundInfo>()
    const rounds: JudgingRound[] = roundRows.map((round) => {
      const site = sites.find(({ id }) => id === round.siteId)
      roundInfoById.set(round.id, { id: round.id, name: round.name, siteName: site?.name ?? "", stage: round.stage, closed: bool(round.closed) })
      const categories = round.stage === "OVERALL_FINAL" ? [...categoriesForRound(round.id, "")] : []
      const ineligibleJudgeIds = [...new Set(categories.flatMap((key) => [...(brewerIdsByCategory.get(key) ?? [])]))]
      return { id: round.id, siteId: round.siteId, stage: round.stage, name: round.name, closed: bool(round.closed),
        entryIds: entryIdsByRound.get(round.id) ?? [], ineligibleJudgeIds, panelJudgeIds: panelIdsByRound.get(round.id) ?? [],
        panelManaged: bool(round.panelManaged), panelId: round.panelId }
    })
    const assignmentRowsByEntry = new Map<string, typeof assignments>()
    for (const assignment of assignments) assignmentRowsByEntry.set(assignment.entryId, [...(assignmentRowsByEntry.get(assignment.entryId) ?? []), assignment])
    const entries = entryRows.map((entry) => {
      const category = categoryKey(entry.versionId, entry.categoryNumber)
      const ineligibleJudgeIds = judgeRows.filter(({ id }) => brewerIdsByCategory.get(category)?.has(id)).map(({ id }) => id)
      const organizerAssignments: OrganizerAssignment[] = (assignmentRowsByEntry.get(entry.id) ?? []).map((assignment) => {
        const roundInfo = roundInfoById.get(assignment.roundId)
        let sheet = null
        try { sheet = assignment.sheet ? JSON.parse(assignment.sheet) : null } catch { sheet = null }
        const date = (sheet as { date?: string } | null)?.date ?? asDate(assignment.reviewDate)
        return { id: assignment.id,
          judge: { id: assignment.judgeId, name: judgeNameById.get(assignment.judgeId) ?? assignment.judgeName, judgeNumber: assignment.judgeNumber },
          ineligible: isIneligible(assignment.roundId, entry.id, assignment.judgeId),
          review: assignment.score == null ? null : { score: assignment.score, feedback: assignment.feedback, sheet, date },
          round: roundInfo }
      }).sort((first, second) => first.judge.name < second.judge.name ? -1 : first.judge.name > second.judge.name ? 1 : 0)
      return { id: entry.id, name: entry.name,
        style: { styleId: entry.styleId, versionId: entry.versionId, guidelineName: entry.guidelineName, versionLabel: entry.versionLabel,
          categoryNumber: entry.categoryNumber, categoryName: entry.categoryName, code: entry.code, name: entry.styleName },
        assignments: organizerAssignments, ineligibleJudgeIds, disqualificationComment: entry.disqualificationComment }
    })
    const activeCategories = new Set(entryRows.map(({ versionId, categoryNumber }) => categoryKey(versionId, categoryNumber)))
    const activeSites = sites.filter((site) => activeCategories.has(categoryKey(site.versionId, site.categoryNumber)))
    const historicalSites = sites.filter((site) => !activeCategories.has(categoryKey(site.versionId, site.categoryNumber)) && rounds.some((round) => round.siteId === site.id))
    const panelMap = new Map<string, JudgingPanel>()
    for (const row of panelRows) {
      const panel = panelMap.get(row.id) ?? { id: row.id, siteId: row.siteId, name: row.name, judgeIds: [] }
      if (row.judgeId) panel.judgeIds.push(row.judgeId)
      panelMap.set(row.id, panel)
    }
    return { judges: judgeRows.map(({ id, name, judgeNumber }) => ({ id, name, judgeNumber })), entries, sites: activeSites,
      rounds, historicalSites, disqualificationAllowed: !bool(access.competition.judgingStarted), panels: [...panelMap.values()] } satisfies JudgingWorkspace
  } finally { connection.release() }
}

export const assignCompetitionJudgingPanel = async (actorId: string, competitionId: string, roundId: string, panelId: string) => {
  competitionId = canonicalUuid(competitionId)
  roundId = canonicalUuid(roundId)
  panelId = canonicalUuid(panelId)
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const access = await manageCompetition(connection, actorId, competitionId, true)
    if (access.type !== "ok") { await connection.rollback(); return access.type }
    if (!["PLANNING", "REGISTRATION", "JUDGING"].includes(access.competition.status)) { await connection.rollback(); return "conflict" as const }
    const rounds = await connection.query<Array<{ siteId: string; closed: number | boolean; stage: JudgingStage }>>(
      "SELECT site_id AS siteId, closed, stage FROM judging_rounds WHERE id=? AND competition_id=? LIMIT 1 FOR UPDATE", [roundId, competitionId],
    )
    const round = rounds[0]
    if (!round) { await connection.rollback(); return "not-found" as const }
    if (bool(round.closed)) { await connection.rollback(); return "conflict" as const }
    const panels = await connection.query<Array<{ id: string; siteId: string | null; name: string }>>(
      "SELECT id, site_id AS siteId, name FROM judging_panels WHERE id=? AND competition_id=? LIMIT 1 FOR UPDATE", [panelId, competitionId],
    )
    const panel = panels[0]
    if (!panel) { await connection.rollback(); return "not-found" as const }
    if (panel.siteId && panel.siteId !== round.siteId) { await connection.rollback(); return "invalid" as const }
    const panelMembers = await connection.query<Array<{ judgeId: string }>>(
      "SELECT judge_id AS judgeId FROM judging_panel_members WHERE panel_id=? ORDER BY member_position", [panelId],
    )
    const judgeIds = panelMembers.map(({ judgeId }) => judgeId)
    if (judgeIds.length < 2 || !access.competition.organizationId) { await connection.rollback(); return "invalid" as const }
    const siteJudges = await connection.query<Array<{ judgeId: string }>>(
      "SELECT judge_id AS judgeId FROM judging_site_judges WHERE site_id=?", [round.siteId],
    )
    const siteJudgeIds = new Set(siteJudges.map(({ judgeId }) => judgeId))
    if (judgeIds.some((judgeId) => !siteJudgeIds.has(judgeId))) { await connection.rollback(); return "invalid" as const }
    const judgeRows = await connection.query<Array<{ id: string; active: number | boolean }>>(
      `SELECT u.id, u.judge_active AS active FROM app_users u JOIN organization_memberships m
       ON m.user_id=u.id AND m.organization_id=? AND m.role='JUDGE'
       WHERE u.id IN (${judgeIds.map(() => "?").join(",")})`, [access.competition.organizationId, ...judgeIds],
    )
    if (judgeRows.length !== judgeIds.length || judgeRows.some(({ active }) => !bool(active))) { await connection.rollback(); return "invalid" as const }
    const roundEntries = await connection.query<Array<{ entryId: string; versionId: string; categoryNumber: number; brewerId: string }>>(
      `SELECT e.id AS entryId, e.style_version_id AS versionId, c.category_number AS categoryNumber, e.brewer_id AS brewerId
       FROM judging_round_entries re JOIN beer_entries e ON e.id=re.entry_id JOIN beer_styles s ON s.id=e.style_id
       JOIN style_categories c ON c.id=s.category_id WHERE re.round_id=? AND e.disqualification_comment IS NULL`, [roundId],
    )
    if (roundEntries.length && judgeIds.length) {
      const conflict = await connection.query<Array<{ found: number | boolean }>>(
        `SELECT EXISTS(SELECT 1 FROM beer_entries own_entry JOIN beer_styles own_style ON own_style.id=own_entry.style_id
         JOIN style_categories own_category ON own_category.id=own_style.category_id
         WHERE own_entry.competition_id=? AND own_entry.brewer_id IN (${judgeIds.map(() => "?").join(",")}) AND (
             (?='OVERALL_FINAL' AND EXISTS(
               SELECT 1 FROM judging_round_entries re JOIN beer_entries target ON target.id=re.entry_id
               JOIN beer_styles target_style ON target_style.id=target.style_id JOIN style_categories target_category ON target_category.id=target_style.category_id
               WHERE re.round_id=? AND target.style_version_id=own_entry.style_version_id
                 AND target_category.category_number=own_category.category_number
             )) OR (?<>'OVERALL_FINAL' AND EXISTS(
               SELECT 1 FROM judging_round_entries re JOIN beer_entries target ON target.id=re.entry_id
               JOIN beer_styles target_style ON target_style.id=target.style_id JOIN style_categories target_category ON target_category.id=target_style.category_id
               WHERE re.round_id=? AND target.disqualification_comment IS NULL AND target.style_version_id=own_entry.style_version_id
                 AND target_category.category_number=own_category.category_number
             ))
         )) AS found`, [competitionId, ...judgeIds, round.stage, roundId, round.stage, roundId],
      )
      if (bool(conflict[0]?.found)) { await connection.rollback(); return "judge-conflict" as const }
    }
    const current = await connection.query<Array<{ id: string; entryId: string; judgeId: string; score: number | null }>>(
      "SELECT id, entry_id AS entryId, judge_id AS judgeId, score FROM judging_assignments WHERE round_id=? FOR UPDATE", [roundId],
    )
    const members = new Set(judgeIds)
    const removed = current.filter(({ judgeId }) => !members.has(judgeId))
    if (removed.some(({ score }) => score != null)) { await connection.rollback(); return "reviews-exist" as const }
    if (removed.length) await connection.query(`DELETE FROM judging_assignments WHERE id IN (${removed.map(() => "?").join(",")})`, removed.map(({ id }) => id))
    const existingPairs = new Set(current.filter(({ judgeId }) => members.has(judgeId)).map(({ entryId, judgeId }) => `${entryId}:${judgeId}`))
    for (const entry of roundEntries) for (const judgeId of judgeIds) if (!existingPairs.has(`${entry.entryId}:${judgeId}`)) {
      await connection.query("INSERT INTO judging_assignments (id, entry_id, judge_id, round_id) VALUES (?, ?, ?, ?)", [randomUUID(), entry.entryId, judgeId, roundId])
    }
    const registered = await connection.query<Array<{ judgeId: string }>>(
      "SELECT judge_id AS judgeId FROM competition_judge_numbers WHERE competition_id=?", [competitionId],
    )
    const registeredIds = new Set(registered.map(({ judgeId }) => judgeId))
    const numberRows = await connection.query<Array<{ maximum: number | null }>>(
      "SELECT MAX(judge_number) AS maximum FROM competition_judge_numbers WHERE competition_id=? FOR UPDATE", [competitionId],
    )
    let nextNumber = Number(numberRows[0]?.maximum ?? 0) + 1
    for (const judgeId of judgeIds) if (!registeredIds.has(judgeId)) {
      await connection.query("INSERT INTO competition_judge_numbers (competition_id, judge_id, judge_number) VALUES (?, ?, ?)", [competitionId, judgeId, nextNumber++])
    }
    await connection.query("UPDATE judging_rounds SET panel_managed=TRUE, panel_id=? WHERE id=?", [panelId, roundId])
    await connection.query("DELETE FROM judging_round_panel_members WHERE round_id=?", [roundId])
    for (const [memberPosition, judgeId] of judgeIds.entries()) await connection.query(
      "INSERT INTO judging_round_panel_members (round_id, judge_id, member_position) VALUES (?, ?, ?)", [roundId, judgeId, memberPosition],
    )
    await connection.commit()
    return "updated" as const
  } catch (error) {
    await connection.rollback()
    throw error
  } finally { connection.release() }
}

export const createCompetitionJudgingPanel = async (actorId: string, competitionId: string, body: { name: string; judgeIds: string[]; siteId?: string | null }) => {
  competitionId = canonicalUuid(competitionId)
  body = normalizeJudgingPanelWrite(body)
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const access = await manageCompetition(connection, actorId, competitionId, true)
    if (access.type !== "ok") { await connection.rollback(); return access.type }
    if (!["PLANNING", "REGISTRATION", "JUDGING"].includes(access.competition.status)) { await connection.rollback(); return "conflict" as const }
    const name = body.name.trim()
    if (!name || name.length > 160 || body.judgeIds.length < 2 || new Set(body.judgeIds).size !== body.judgeIds.length) {
      await connection.rollback(); return "invalid" as const
    }
    const judgeIds = body.judgeIds
    const judges = access.competition.organizationId ? await connection.query<Array<{ id: string; active: number | boolean }>>(
      `SELECT u.id, u.judge_active AS active FROM app_users u JOIN organization_memberships m
       ON m.user_id=u.id AND m.organization_id=? AND m.role='JUDGE'
       WHERE u.id IN (${judgeIds.map(() => "?").join(",")})`, [access.competition.organizationId, ...judgeIds],
    ) : []
    if (judges.length !== judgeIds.length || judges.some(({ active }) => !bool(active))) { await connection.rollback(); return "invalid" as const }
    let siteId = body.siteId ?? null
    if (siteId) {
      const sites = await connection.query<Array<{ name: string }>>(
        "SELECT name FROM judging_sites WHERE id=? AND competition_id=? LIMIT 1 FOR UPDATE", [siteId, competitionId],
      )
      if (!sites.length) { await connection.rollback(); return "not-found" as const }
    } else {
      const sites = await connection.query<Array<{ id: string; name: string }>>(
        "SELECT id, name FROM judging_sites WHERE competition_id=? ORDER BY name, id", [competitionId],
      )
      if (sites.length) { siteId = sites[0].id }
      else {
        const candidates = await connection.query<Array<{ versionId: string; categoryNumber: number; name: string }>>(
          `SELECT c.version_id AS versionId, c.category_number AS categoryNumber, sc.name FROM competition_style_categories c
           JOIN style_categories sc ON sc.version_id=c.version_id AND sc.category_number=c.category_number
           WHERE c.competition_id=? ORDER BY c.version_id, c.category_number LIMIT 1`, [competitionId],
        )
        const candidate = candidates[0]
        if (!candidate) { await connection.rollback(); return "invalid" as const }
        siteId = randomUUID()
        await connection.query("INSERT INTO judging_sites (id, competition_id, version_id, category_number, name) VALUES (?, ?, ?, ?, ?)",
          [siteId, competitionId, candidate.versionId, candidate.categoryNumber, candidate.name])
        for (const judgeId of judgeIds) await connection.query("INSERT INTO judging_site_judges (site_id, judge_id) VALUES (?, ?)", [siteId, judgeId])
      }
    }
    const taken = await connection.query<Array<{ found: number | boolean }>>(
      "SELECT EXISTS(SELECT 1 FROM judging_panels WHERE competition_id=? AND LOWER(name)=LOWER(?)) AS found", [competitionId, name],
    )
    if (bool(taken[0]?.found)) { await connection.rollback(); return "conflict" as const }
    const id = randomUUID()
    await connection.query("INSERT INTO judging_panels (id, competition_id, site_id, name) VALUES (?, ?, ?, ?)", [id, competitionId, siteId, name])
    for (const [memberPosition, judgeId] of judgeIds.entries()) await connection.query(
      "INSERT INTO judging_panel_members (panel_id, judge_id, member_position) VALUES (?, ?, ?)", [id, judgeId, memberPosition],
    )
    await connection.commit()
    return { id, siteId, name, judgeIds } satisfies JudgingPanel
  } catch (error) {
    await connection.rollback()
    throw error
  } finally { connection.release() }
}

export const updateCompetitionJudgingPanel = async (actorId: string, competitionId: string, panelId: string, body: { name: string; judgeIds: string[]; siteId?: string | null }) => {
  competitionId = canonicalUuid(competitionId)
  panelId = canonicalUuid(panelId)
  body = normalizeJudgingPanelWrite(body)
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const access = await manageCompetition(connection, actorId, competitionId, true)
    if (access.type !== "ok") { await connection.rollback(); return access.type }
    if (!["PLANNING", "REGISTRATION", "JUDGING"].includes(access.competition.status)) { await connection.rollback(); return "conflict" as const }
    const currentRows = await connection.query<Array<{ siteId: string | null }>>(
      "SELECT site_id AS siteId FROM judging_panels WHERE id=? AND competition_id=? LIMIT 1 FOR UPDATE", [panelId, competitionId],
    )
    if (!currentRows.length) { await connection.rollback(); return "not-found" as const }
    const current = currentRows[0]
    const requestedSiteId = body.siteId ?? current.siteId
    if (requestedSiteId) {
      const sites = await connection.query<Array<{ id: string }>>(
        "SELECT id FROM judging_sites WHERE id=? AND competition_id=? LIMIT 1", [requestedSiteId, competitionId],
      )
      if (!sites.length) { await connection.rollback(); return "not-found" as const }
    }
    const name = body.name.trim()
    if (!name || name.length > 160 || body.judgeIds.length < 2 || new Set(body.judgeIds).size !== body.judgeIds.length) {
      await connection.rollback(); return "invalid" as const
    }
    const members = await connection.query<Array<{ judgeId: string }>>(
      "SELECT judge_id AS judgeId FROM judging_panel_members WHERE panel_id=?", [panelId],
    )
    const oldMemberIds = new Set(members.map(({ judgeId }) => judgeId))
    if (!access.competition.organizationId) { await connection.rollback(); return "invalid" as const }
    const judges = await connection.query<Array<{ id: string; active: number | boolean }>>(
      `SELECT u.id, u.judge_active AS active FROM app_users u JOIN organization_memberships m
       ON m.user_id=u.id AND m.organization_id=? AND m.role='JUDGE'
       WHERE u.id IN (${body.judgeIds.map(() => "?").join(",")})`, [access.competition.organizationId, ...body.judgeIds],
    )
    if (judges.length !== body.judgeIds.length || judges.some(({ id, active }) => !oldMemberIds.has(id) && !bool(active))) {
      await connection.rollback(); return "invalid" as const
    }
    const taken = await connection.query<Array<{ found: number | boolean }>>(
      "SELECT EXISTS(SELECT 1 FROM judging_panels WHERE competition_id=? AND id<>? AND LOWER(name)=LOWER(?)) AS found", [competitionId, panelId, name],
    )
    if (bool(taken[0]?.found)) { await connection.rollback(); return "conflict" as const }
    await connection.query("UPDATE judging_panels SET site_id=?, name=? WHERE id=?", [requestedSiteId, name, panelId])
    await connection.query("DELETE FROM judging_panel_members WHERE panel_id=?", [panelId])
    for (const [memberPosition, judgeId] of body.judgeIds.entries()) await connection.query(
      "INSERT INTO judging_panel_members (panel_id, judge_id, member_position) VALUES (?, ?, ?)", [panelId, judgeId, memberPosition],
    )
    await connection.commit()
    return { id: panelId, siteId: requestedSiteId, name, judgeIds: body.judgeIds } satisfies JudgingPanel
  } catch (error) {
    await connection.rollback()
    throw error
  } finally { connection.release() }
}

export const updateCompetitionJudgingSite = async (actorId: string, competitionId: string, siteId: string, body: { name: string; judgeIds: string[] }) => {
  // Spring binds these identifiers as UUID values before comparisons and queries.
  const normalizedSiteId = siteId.toLowerCase()
  const judgeIds = body.judgeIds.map((id) => id.toLowerCase())
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const access = await manageCompetition(connection, actorId, competitionId, true)
    if (access.type !== "ok") { await connection.rollback(); return access.type }
    if (!["PLANNING", "REGISTRATION", "JUDGING"].includes(access.competition.status)) { await connection.rollback(); return "conflict" as const }
    const sites = await connection.query<Array<{ id: string; versionId: string; categoryNumber: number; name: string }>>(
      `SELECT s.id, s.version_id AS versionId, s.category_number AS categoryNumber, s.name FROM judging_sites s
       WHERE s.id=? AND s.competition_id=? AND EXISTS(
         SELECT 1 FROM beer_entries e JOIN beer_styles bs ON bs.id=e.style_id JOIN style_categories c ON c.id=bs.category_id
         WHERE e.competition_id=s.competition_id AND c.version_id=s.version_id AND c.category_number=s.category_number
       ) LIMIT 1 FOR UPDATE`, [normalizedSiteId, competitionId],
    )
    const site = sites[0]
    if (!site) { await connection.rollback(); return "not-found" as const }
    if (new Set(judgeIds).size !== judgeIds.length) { await connection.rollback(); return "invalid" as const }
    const currentRows = await connection.query<Array<{ judgeId: string }>>(
      "SELECT judge_id AS judgeId FROM judging_site_judges WHERE site_id=?", [normalizedSiteId],
    )
    const currentIds = new Set(currentRows.map(({ judgeId }) => judgeId))
    const judges = judgeIds.length && access.competition.organizationId ? await connection.query<Array<{ id: string; active: number | boolean }>>(
      `SELECT u.id, u.judge_active AS active FROM app_users u JOIN organization_memberships m
       ON m.user_id=u.id AND m.organization_id=? AND m.role='JUDGE'
       WHERE u.id IN (${judgeIds.map(() => "?").join(",")})`, [access.competition.organizationId, ...judgeIds],
    ) : []
    if (judges.length !== judgeIds.length || judges.some(({ id, active }) => !currentIds.has(id) && !bool(active))) {
      await connection.rollback(); return "invalid" as const
    }
    const activeRows = await connection.query<Array<{ judgeId: string }>>(
      `SELECT DISTINCT a.judge_id AS judgeId FROM judging_assignments a JOIN judging_rounds r ON r.id=a.round_id
       WHERE r.competition_id=? AND r.site_id=? AND r.closed=FALSE`, [competitionId, normalizedSiteId],
    )
    if (activeRows.some(({ judgeId }) => !judgeIds.includes(judgeId))) { await connection.rollback(); return "conflict" as const }
    const name = body.name.trim()
    if (!name || name.length > 160) { await connection.rollback(); return "invalid" as const }
    await connection.query("UPDATE judging_sites SET name=? WHERE id=?", [name, normalizedSiteId])
    await connection.query("DELETE FROM judging_site_judges WHERE site_id=?", [normalizedSiteId])
    for (const judgeId of judgeIds) await connection.query("INSERT INTO judging_site_judges (site_id, judge_id) VALUES (?, ?)", [normalizedSiteId, judgeId])
    await connection.commit()
    return { ...site, id: normalizedSiteId, name, judgeIds } satisfies JudgingSite
  } catch (error) {
    await connection.rollback()
    throw error
  } finally { connection.release() }
}

export const downloadCompetitionReportCsv = async (actorId: string, competitionId: string, language: "nb" | "en") => {
  const connection = await databasePool().getConnection()
  try {
    const access = await manageCompetition(connection, actorId, competitionId, false)
    if (access.type !== "ok") return access.type
    const publications = await connection.query<Array<{ id: string }>>(
      "SELECT id FROM competition_result_publications WHERE competition_id=? LIMIT 1", [competitionId],
    )
    const publication = publications[0]
    if (!publication) return "not-found" as const
    const rows = await connection.query<Array<{
      entryId: string; rank: number; name: string; breweryName: string | null; categoryNumber: number
      styleCode: string; styleName: string; averageScore: number
    }>>(
      `SELECT entry_id AS entryId, placing AS rank, entry_name AS name, brewery_name AS breweryName,
       category_number AS categoryNumber, style_code AS styleCode, style_name AS styleName, average_score AS averageScore
       FROM competition_result_rows WHERE publication_id=? AND disqualified=FALSE ORDER BY placing`, [publication.id],
    )
    sortPublishedRows(rows)
    const reviews = rows.length ? await connection.query<Array<{ entryId: string; roundName: string | null; score: number; feedback: string | null }>>(
      `SELECT r.entry_id AS entryId, rv.round_name AS roundName, rv.score, rv.feedback
       FROM competition_result_reviews rv JOIN competition_result_rows r ON r.id=rv.result_id
       WHERE r.publication_id=? AND r.disqualified=FALSE ORDER BY r.placing, r.entry_id, rv.review_order`, [publication.id],
    ) : []
    const labels = language === "en"
      ? ["Rank", "Beer", "Brewery", "Style", "Score", "Round", "Reviews", "Feedback"]
      : ["Plassering", "Øl", "Bryggeri", "Stil", "Poeng", "Runde", "Bedømm.", "Tilbakemelding"]
    const quote = (value: string) => `"${value.replaceAll('"', '""')}"`
    const reviewMap = new Map<string, typeof reviews>()
    for (const review of reviews) reviewMap.set(review.entryId, [...(reviewMap.get(review.entryId) ?? []), review])
    const lines = [labels.join(";")]
    for (const row of rows) {
      const score = Number(row.averageScore).toFixed(2).replace(".", language === "nb" ? "," : ".")
      const base = [String(row.rank), row.name, row.breweryName ?? "", `${row.categoryNumber}${row.styleCode} ${row.styleName}`, score]
      const entryReviews = reviewMap.get(row.entryId) ?? []
      if (!entryReviews.length) lines.push((base.concat(["", "", ""])).map(quote).join(";"))
      else for (const [index, review] of entryReviews.entries()) {
        const round = review.roundName ?? (language === "en" ? `Review ${index + 1}` : `Bedømming ${index + 1}`)
        lines.push(base.concat([round, String(review.score), review.feedback ?? ""]).map(quote).join(";"))
      }
    }
    return "\uFEFF" + lines.join("\r\n")
  } finally { connection.release() }
}

export const getCompetitionReportData = async (actorId: string, competitionId: string, language: "nb" | "en" = "nb") => {
  const connection = await databasePool().getConnection()
  try {
    const access = await manageCompetition(connection, actorId, competitionId, false)
    if (access.type !== "ok") return access.type
    const publication = await connection.query<Array<{ id: string }>>(
      "SELECT id FROM competition_result_publications WHERE competition_id=? LIMIT 1", [competitionId],
    )
    if (!publication[0]) return "not-found" as const
    const rows = await connection.query<Array<{
      entryId: string; rank: number; name: string; breweryName: string | null; categoryNumber: number
      styleCode: string; styleName: string; averageScore: number; reviewCount: number
    }>>(
      `SELECT entry_id AS entryId, placing AS rank, entry_name AS name, brewery_name AS breweryName,
       category_number AS categoryNumber, style_code AS styleCode, style_name AS styleName,
       average_score AS averageScore, review_count AS reviewCount FROM competition_result_rows
       WHERE publication_id=? AND disqualified=FALSE ORDER BY placing`, [publication[0].id],
    )
    sortPublishedRows(rows)
    const reviews = rows.length ? await connection.query<Array<{ entryId: string; roundName: string | null; score: number; feedback: string | null }>>(
      `SELECT r.entry_id AS entryId, rv.round_name AS roundName, rv.score, rv.feedback
       FROM competition_result_reviews rv JOIN competition_result_rows r ON r.id=rv.result_id
       WHERE r.publication_id=? AND r.disqualified=FALSE ORDER BY r.placing, r.entry_id, rv.review_order`, [publication[0].id],
    ) : []
    const competitionRows = await connection.query<Array<{ name: string }>>("SELECT name FROM competitions WHERE id=? LIMIT 1", [competitionId])
    const reviewMap = new Map<string, typeof reviews>()
    for (const review of reviews) reviewMap.set(review.entryId, [...(reviewMap.get(review.entryId) ?? []), review])
    const labeledReviews = new Map<string, typeof reviews>()
    for (const [entryId, entryReviews] of reviewMap) {
      labeledReviews.set(entryId, entryReviews.map((review, index) => ({
        ...review,
        roundName: review.roundName ?? (language === "en" ? `Review ${index + 1}` : `Bedømming ${index + 1}`),
      })))
    }
    return { name: competitionRows[0]?.name ?? "", rows, reviews: labeledReviews }
  } finally { connection.release() }
}

export const getCompetitionJudgeSheetData = async (actorId: string, competitionId: string) => {
  const connection = await databasePool().getConnection()
  try {
    const access = await manageCompetition(connection, actorId, competitionId, false)
    if (access.type !== "ok") return access.type
    const publications = await connection.query<Array<{ id: string }>>(
      "SELECT id FROM competition_result_publications WHERE competition_id=? LIMIT 1", [competitionId],
    )
    if (!publications[0]) return "not-found" as const
    const competition = await connection.query<Array<{ name: string; showJudgeNames: number | boolean }>>(
      "SELECT name, show_judge_names AS showJudgeNames FROM competitions WHERE id=? LIMIT 1", [competitionId],
    )
    const reviews = await connection.query<Array<{
      entryId: string; entryName: string; styleCode: string; styleName: string; categoryNumber: number; categoryName: string
      score: number; feedback: string | null; roundName: string | null; sheet: string; judgeName: string | null; judgeNumber: number | null
      reviewOrder: number
    }>>(
      `SELECT r.entry_id AS entryId, r.entry_name AS entryName, r.style_code AS styleCode, r.style_name AS styleName,
       r.category_number AS categoryNumber, r.category_name AS categoryName, rv.score, rv.feedback, rv.round_name AS roundName,
       rv.sheet, rv.judge_name AS judgeName, rv.judge_number AS judgeNumber, rv.review_order AS reviewOrder
       FROM competition_result_rows r JOIN competition_result_reviews rv ON rv.result_id=r.id
       WHERE r.publication_id=? AND r.disqualified=FALSE AND rv.sheet IS NOT NULL
       ORDER BY r.placing, r.entry_id, rv.review_order`, [publications[0].id],
    )
    if (!reviews.length) return "not-found" as const
    return { competition: competition[0]?.name ?? "", showJudgeNames: bool(competition[0]?.showJudgeNames), reviews }
  } finally { connection.release() }
}

export const getPublishedEntryJudgeSheetData = async (actorId: string, competitionId: string, entryId: string, roundId?: string) => {
  const connection = await databasePool().getConnection()
  try {
    const actors = await connection.query<Array<{ id: string; locked: number | boolean; master: number | boolean; brewer: number | boolean }>>(
      `SELECT u.id, u.locked, EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND r.role='MASTER') AS master,
       EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND r.role='BREWER') AS brewer FROM app_users u WHERE u.id=? LIMIT 1`, [actorId],
    )
    if (!actors.length || bool(actors[0].locked) || !await actorSessionAllowed(connection, actorId)) return "unauthorized" as const
    const actor = actors[0]
    if (!bool(actor.master) && !bool(actor.brewer)) return "not-found" as const
    const publications = await connection.query<Array<{ id: string }>>(
      "SELECT id FROM competition_result_publications WHERE competition_id=? LIMIT 1", [competitionId],
    )
    const publication = publications[0]
    if (!publication) return "not-found" as const
    const rows = await connection.query<Array<{
      rowId: string; entryId: string; brewerId: string; name: string; styleCode: string; styleName: string; categoryNumber: number; categoryName: string
    }>>(
      `SELECT r.id AS rowId, r.entry_id AS entryId, r.brewer_id AS brewerId, r.entry_name AS name, r.style_code AS styleCode,
       r.style_name AS styleName, r.category_number AS categoryNumber, r.category_name AS categoryName
       FROM competition_result_rows r WHERE r.publication_id=? AND r.entry_id=? AND r.disqualified=FALSE LIMIT 1`, [publication.id, entryId],
    )
    const row = rows[0]
    if (!row) return "not-found" as const
    const competition = await connection.query<Array<{ name: string; organizationId: string | null; shareCategories: number | boolean; showJudgeNames: number | boolean }>>(
      "SELECT name, organization_id AS organizationId, share_category_reviews AS shareCategories, show_judge_names AS showJudgeNames FROM competitions WHERE id=? LIMIT 1", [competitionId],
    )
    const settings = competition[0]
    if (!settings) return "not-found" as const
    if (!bool(actor.master) && !userMatchesTenant(actorId, settings.organizationId)) return "not-found" as const
    if (!bool(actor.master) && row.brewerId !== actorId) {
      if (!bool(settings.shareCategories)) return "not-found" as const
      const categories = await connection.query<Array<{ found: number | boolean }>>(
        `SELECT EXISTS(SELECT 1 FROM beer_entries e JOIN beer_styles s ON s.id=e.style_id JOIN style_categories c ON c.id=s.category_id
         JOIN competition_result_rows target ON target.id=? WHERE e.competition_id=? AND e.brewer_id=?
           AND e.style_version_id=target.style_version_id AND c.category_number=target.category_number) AS found`, [row.rowId, competitionId, actorId],
      )
      if (!bool(categories[0]?.found)) return "not-found" as const
    }
    const reviews = await connection.query<Array<{
      score: number; feedback: string | null; roundName: string | null; sheet: string; reviewDate: string | Date | null
      judgeName: string | null; judgeNumber: number | null; reviewOrder: number
    }>>(
      `SELECT rv.score, rv.feedback, rv.round_name AS roundName, rv.sheet, rv.review_date AS reviewDate,
       rv.judge_name AS judgeName, rv.judge_number AS judgeNumber, rv.review_order AS reviewOrder
       FROM competition_result_reviews rv WHERE rv.result_id=? AND rv.sheet IS NOT NULL
       ${roundId ? "AND (rv.round_id=? OR (rv.round_id IS NULL AND CONCAT('legacy:', rv.round_name)=?))" : ""}
       ORDER BY rv.review_order`, roundId ? [row.rowId, roundId, roundId] : [row.rowId],
    )
    if (!reviews.length) return "not-found" as const
    return { competition: settings.name, showJudgeNames: bool(settings.showJudgeNames), row, reviews }
  } finally { connection.release() }
}

export const getClosedRoundEntryJudgeSheetData = async (actorId: string, competitionId: string, roundId: string, entryId: string) => {
  const connection = await databasePool().getConnection()
  try {
    const actors = await connection.query<Array<{ locked: number | boolean; master: number | boolean; brewer: number | boolean }>>(
      `SELECT locked, EXISTS(SELECT 1 FROM user_roles WHERE user_id=? AND role='MASTER') AS master,
       EXISTS(SELECT 1 FROM user_roles WHERE user_id=? AND role='BREWER') AS brewer FROM app_users WHERE id=? LIMIT 1`, [actorId, actorId, actorId],
    )
    if (!actors.length || bool(actors[0].locked) || !await actorSessionAllowed(connection, actorId)) return "unauthorized" as const
    const master = bool(actors[0].master)
    if (!master && !bool(actors[0].brewer)) return "not-found" as const
    const competitions = await connection.query<Array<{ name: string; organizationId: string | null; shareCategories: number | boolean; showJudgeNames: number | boolean }>>(
      "SELECT name, organization_id AS organizationId, share_category_reviews AS shareCategories, show_judge_names AS showJudgeNames FROM competitions WHERE id=? LIMIT 1", [competitionId],
    )
    const competition = competitions[0]
    if (!competition) return "not-found" as const
    if (!master && !userMatchesTenant(actorId, competition.organizationId)) return "not-found" as const
    const entries = await connection.query<Array<{
      id: string; brewerId: string; disqualificationComment: string | null; styleId: string; versionId: string
      guidelineName: string; versionLabel: string; categoryNumber: number; categoryName: string; styleCode: string; styleName: string
    }>>(
      `SELECT e.id, e.brewer_id AS brewerId, e.disqualification_comment AS disqualificationComment, s.id AS styleId,
       e.style_version_id AS versionId, g.name AS guidelineName, v.label AS versionLabel, c.category_number AS categoryNumber,
       c.name AS categoryName, s.style_code AS styleCode, s.name AS styleName
       FROM beer_entries e JOIN beer_styles s ON s.id=e.style_id JOIN style_categories c ON c.id=s.category_id
       JOIN style_guideline_versions v ON v.id=e.style_version_id JOIN style_guidelines g ON g.id=v.guideline_id
       WHERE e.competition_id=?`, [competitionId],
    )
    const entry = entries.find(({ id }) => id === entryId)
    if (!entry || entry.disqualificationComment != null) return "not-found" as const
    const ownCategories = new Set(entries.filter(({ brewerId }) => brewerId === actorId).map(({ versionId, categoryNumber }) => `${versionId}:${categoryNumber}`))
    const entryCategory = `${entry.versionId}:${entry.categoryNumber}`
    if (!master && entry.brewerId !== actorId && (!bool(competition.shareCategories) || !ownCategories.has(entryCategory))) return "not-found" as const
    const rounds = await connection.query<Array<{ name: string; stage: JudgingStage; closed: number | boolean }>>(
      "SELECT name, stage, closed FROM judging_rounds WHERE id=? AND competition_id=? LIMIT 1", [roundId, competitionId],
    )
    const round = rounds[0]
    if (!round || !bool(round.closed)) return "not-found" as const
    let eligibleCategories = new Set([entryCategory])
    if (round.stage === "OVERALL_FINAL") {
      const roundEntryRows = await connection.query<Array<{ entryId: string }>>(
        "SELECT entry_id AS entryId FROM judging_round_entries WHERE round_id=? ORDER BY entry_id", [roundId],
      )
      eligibleCategories = new Set(roundEntryRows.map(({ entryId: id }) => entries.find(({ id: entryId }) => entryId === id)).filter((candidate): candidate is (typeof entries)[number] => !!candidate).map(({ versionId, categoryNumber }) => `${versionId}:${categoryNumber}`))
    }
    const assignments = await connection.query<Array<{
      score: number; feedback: string | null; sheet: string; reviewDate: string | Date | null; judgeId: string
      judgeName: string; judgeNumber: number | null
    }>>(
      `SELECT a.score, a.feedback, a.sheet, a.review_date AS reviewDate, a.judge_id AS judgeId,
       u.display_name AS judgeName, jn.judge_number AS judgeNumber FROM judging_assignments a JOIN app_users u ON u.id=a.judge_id
       LEFT JOIN competition_judge_numbers jn ON jn.competition_id=? AND jn.judge_id=a.judge_id
       WHERE a.entry_id=? AND a.round_id=? AND a.score IS NOT NULL AND a.sheet IS NOT NULL ORDER BY a.id`, [competitionId, entryId, roundId],
    )
    const reviews = assignments.filter(({ judgeId }) => ![...eligibleCategories].some((category) => entries.some((candidate) =>
      candidate.brewerId === judgeId && `${candidate.versionId}:${candidate.categoryNumber}` === category,
    ))).map((review, index) => ({
      entryId, entryName: entryId, styleCode: entry.styleCode, styleName: entry.styleName,
      categoryNumber: entry.categoryNumber, categoryName: entry.categoryName, score: review.score,
      feedback: review.feedback, roundName: round.name, sheet: review.sheet, judgeName: review.judgeName,
      judgeNumber: review.judgeNumber, reviewOrder: index,
    }))
    if (!reviews.length) return "not-found" as const
    return { competition: competition.name, showJudgeNames: bool(competition.showJudgeNames), entryName: entryId, reviews }
  } finally { connection.release() }
}

export const getPublishedCompetitionResultsPage = async (
  actorId: string,
  competitionId: string,
  request: { page?: number; size?: number; search?: string; sort?: string; direction?: string },
) => {
  const connection = await databasePool().getConnection()
  try {
    const actors = await connection.query<Array<{ id: string; locked: number | boolean }>>(
      "SELECT id, locked FROM app_users WHERE id=? LIMIT 1", [actorId],
    )
    if (!actors.length) return "unauthorized" as const
    if (bool(actors[0].locked)) return "unauthorized" as const
    if (!await actorSessionAllowed(connection, actorId)) return "unauthorized" as const
    const competitions = await connection.query<Array<{ organizationId: string | null; locked: number | boolean | null; openToAll: number | boolean }>>(
      `SELECT c.organization_id AS organizationId, o.locked, c.open_to_all_brewers AS openToAll
       FROM competitions c LEFT JOIN organizations o ON o.id=c.organization_id WHERE c.id=? LIMIT 1`, [competitionId],
    )
    const competition = competitions[0]
    if (!competition) return "not-found" as const
    const masters = await connection.query<Array<{ id: string }>>("SELECT user_id AS id FROM user_roles WHERE user_id=? AND role='MASTER' LIMIT 1", [actorId])
    const master = masters.length > 0
    if (!master && !userMatchesTenant(actorId, competition.organizationId)) return "not-found" as const
    if (bool(competition.locked)) return "not-found" as const
    if (!master && !bool(competition.openToAll)) {
      const memberships = competition.organizationId ? await connection.query<Array<{ id: string }>>(
        "SELECT user_id AS id FROM organization_memberships WHERE user_id=? AND organization_id=? LIMIT 1", [actorId, competition.organizationId],
      ) : []
      if (!memberships.length) return "not-found" as const
    }
    const requestedPage = Number.isFinite(request.page) ? Math.trunc(request.page!) : 0
    const requestedSize = Number.isFinite(request.size) ? Math.trunc(request.size!) : 25
    const page = normalizePageIndex(requestedPage)
    const size = Math.min(100, Math.max(1, requestedSize))
    const search = (request.search ?? "").trim()
    const sort = ["rank", "name", "score"].includes(request.sort ?? "") ? request.sort! : "rank"
    const descending = request.direction?.toLowerCase() === "desc"
    const publications = await connection.query<Array<{ id: string }>>(
      "SELECT id FROM competition_result_publications WHERE competition_id=? LIMIT 1", [competitionId],
    )
    if (!publications.length) return { items: [], page, size, totalItems: 0, totalPages: 0 }
    const where = `publication_id=? AND disqualified=FALSE AND (?='' OR LOWER(entry_name) LIKE CONCAT('%', LOWER(?), '%') OR LOWER(style_name) LIKE CONCAT('%', LOWER(?), '%') OR LOWER(COALESCE(brewery_name, '')) LIKE CONCAT('%', LOWER(?), '%'))`
    const countRows = await connection.query<Array<{ total: number | string }>>(
      `SELECT COUNT(*) AS total FROM competition_result_rows WHERE ${where}`, [publications[0].id, search, search, search, search],
    )
    const totalItems = Number(countRows[0]?.total ?? 0)
    const sortColumn = sort === "name" ? "entry_name" : sort === "score" ? "average_score" : "placing"
    const sortDirection = descending ? "DESC" : "ASC"
    const results = await connection.query<Array<{
      entryId: string; rank: number; name: string; breweryName: string | null; averageScore: number
      reviewCount: number; judgingStage: "PRELIMINARY" | "CATEGORY_FINAL" | "OVERALL_FINAL" | null
      styleId: string; versionId: string; guidelineName: string; versionLabel: string; categoryNumber: number
      categoryName: string; code: string; styleName: string
    }>>(
      `SELECT entry_id AS entryId, placing AS rank, entry_name AS name, brewery_name AS breweryName, average_score AS averageScore,
       review_count AS reviewCount, judging_stage AS judgingStage, style_id AS styleId, style_version_id AS versionId,
       guideline_name AS guidelineName, version_label AS versionLabel, category_number AS categoryNumber,
       category_name AS categoryName, style_code AS code, style_name AS styleName
       FROM competition_result_rows WHERE ${where} ORDER BY ${sortColumn} ${sortDirection}, ${javaUuidOrderSql("entry_id")} ASC LIMIT ? OFFSET ?`,
      [publications[0].id, search, search, search, search, size, page * size],
    )
    return {
      items: results.map((row) => ({
        entryId: row.entryId, rank: row.rank, name: row.name, breweryName: row.breweryName,
        averageScore: Number(row.averageScore), reviewCount: row.reviewCount, judgingStage: row.judgingStage,
        style: {
          styleId: row.styleId, versionId: row.versionId, guidelineName: row.guidelineName, versionLabel: row.versionLabel,
          categoryNumber: row.categoryNumber, categoryName: row.categoryName, code: row.code, name: row.styleName,
        },
      })),
      page, size, totalItems, totalPages: Math.ceil(totalItems / size),
    }
  } finally { connection.release() }
}

export const getPublishedRoundResultsPage = async (
  actorId: string,
  competitionId: string,
  roundId: string,
  request: { page?: number; size?: number; search?: string; sort?: string; direction?: string },
) => {
  const connection = await databasePool().getConnection()
  try {
    const actors = await connection.query<Array<{ id: string; locked: number | boolean }>>(
      "SELECT id, locked FROM app_users WHERE id=? LIMIT 1", [actorId],
    )
    if (!actors.length) return "unauthorized" as const
    if (bool(actors[0].locked)) return "unauthorized" as const
    if (!await actorSessionAllowed(connection, actorId)) return "unauthorized" as const
    const competitions = await connection.query<Array<{ organizationId: string | null; locked: number | boolean | null; openToAll: number | boolean }>>(
      `SELECT c.organization_id AS organizationId, o.locked, c.open_to_all_brewers AS openToAll
       FROM competitions c LEFT JOIN organizations o ON o.id=c.organization_id WHERE c.id=? LIMIT 1`, [competitionId],
    )
    const competition = competitions[0]
    if (!competition) return "not-found" as const
    const masters = await connection.query<Array<{ id: string }>>("SELECT user_id AS id FROM user_roles WHERE user_id=? AND role='MASTER' LIMIT 1", [actorId])
    const master = masters.length > 0
    if (!master && !userMatchesTenant(actorId, competition.organizationId)) return "not-found" as const
    if (bool(competition.locked)) return "not-found" as const
    if (!master && !bool(competition.openToAll)) {
      const memberships = competition.organizationId ? await connection.query<Array<{ id: string }>>(
        "SELECT user_id AS id FROM organization_memberships WHERE user_id=? AND organization_id=? LIMIT 1", [actorId, competition.organizationId],
      ) : []
      if (!memberships.length) return "not-found" as const
    }
    const requestedPage = Number.isFinite(request.page) ? Math.trunc(request.page!) : 0
    const requestedSize = Number.isFinite(request.size) ? Math.trunc(request.size!) : 25
    const page = normalizePageIndex(requestedPage)
    const size = Math.min(100, Math.max(1, requestedSize))
    const search = (request.search ?? "").trim()
    const sort = ["rank", "name", "score"].includes(request.sort ?? "") ? request.sort! : "rank"
    const descending = request.direction?.toLowerCase() === "desc"
    const where = `p.competition_id=? AND rv.round_id=? AND r.disqualified=FALSE AND
      (?='' OR LOWER(r.entry_name) LIKE CONCAT('%', LOWER(?), '%') OR LOWER(r.style_name) LIKE CONCAT('%', LOWER(?), '%') OR LOWER(COALESCE(r.brewery_name, '')) LIKE CONCAT('%', LOWER(?), '%'))`
    const countRows = await connection.query<Array<{ total: number | string }>>(
      `SELECT COUNT(DISTINCT r.id) AS total FROM competition_result_reviews rv
       JOIN competition_result_rows r ON r.id=rv.result_id JOIN competition_result_publications p ON p.id=r.publication_id WHERE ${where}`,
      [competitionId, roundId, search, search, search, search],
    )
    const totalItems = Number(countRows[0]?.total ?? 0)
    const scoreDirection = sort === "score" ? (descending ? "DESC" : "ASC") : (descending ? "ASC" : "DESC")
    const resultIdOrder = `${javaUuidOrderSql("r.entry_id")} ASC`
    const orderBy = sort === "name"
      ? `r.entry_name ${descending ? "DESC" : "ASC"}, ${resultIdOrder}`
      : `AVG(rv.score) ${scoreDirection}, ${resultIdOrder}`
    const results = await connection.query<Array<{
      entryId: string; rank: number; name: string; breweryName: string | null; averageScore: number
      reviewCount: number; styleId: string; versionId: string; guidelineName: string; versionLabel: string
      categoryNumber: number; categoryName: string; code: string; styleName: string
    }>>(
      `SELECT r.entry_id AS entryId, RANK() OVER (ORDER BY AVG(rv.score) DESC) AS rank, r.entry_name AS name,
       r.brewery_name AS breweryName, AVG(rv.score) AS averageScore, COUNT(rv.score) AS reviewCount,
       r.style_id AS styleId, r.style_version_id AS versionId, r.guideline_name AS guidelineName,
       r.version_label AS versionLabel, r.category_number AS categoryNumber, r.category_name AS categoryName,
       r.style_code AS code, r.style_name AS styleName
       FROM competition_result_reviews rv JOIN competition_result_rows r ON r.id=rv.result_id
       JOIN competition_result_publications p ON p.id=r.publication_id WHERE ${where}
       GROUP BY r.id, r.entry_id, r.entry_name, r.brewery_name, r.style_id, r.style_version_id, r.guideline_name,
       r.version_label, r.category_number, r.category_name, r.style_code, r.style_name
       ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
      [competitionId, roundId, search, search, search, search, size, page * size],
    )
    return {
      items: results.map((row) => ({
        entryId: row.entryId, rank: Number(row.rank), name: row.name, breweryName: row.breweryName,
        averageScore: Number(row.averageScore), reviewCount: Number(row.reviewCount),
        style: {
          styleId: row.styleId, versionId: row.versionId, guidelineName: row.guidelineName, versionLabel: row.versionLabel,
          categoryNumber: row.categoryNumber, categoryName: row.categoryName, code: row.code, name: row.styleName,
        },
      })),
      page, size, totalItems, totalPages: Math.ceil(totalItems / size),
    }
  } finally { connection.release() }
}

export const deleteCompetitionJudgingPanel = async (actorId: string, competitionId: string, panelId: string) => {
  competitionId = canonicalUuid(competitionId)
  panelId = canonicalUuid(panelId)
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const access = await manageCompetition(connection, actorId, competitionId, true)
    if (access.type !== "ok") { await connection.rollback(); return access.type }
    if (!["PLANNING", "REGISTRATION", "JUDGING"].includes(access.competition.status)) { await connection.rollback(); return "conflict" as const }
    const panels = await connection.query<Array<{ id: string }>>(
      "SELECT id FROM judging_panels WHERE id=? AND competition_id=? LIMIT 1 FOR UPDATE", [panelId, competitionId],
    )
    if (!panels.length) { await connection.rollback(); return "not-found" as const }
    await connection.query("DELETE FROM judging_panel_members WHERE panel_id=?", [panelId])
    await connection.query("DELETE FROM judging_panels WHERE id=? AND competition_id=?", [panelId, competitionId])
    await connection.commit()
    return "deleted" as const
  } catch (error) {
    await connection.rollback()
    throw error
  } finally { connection.release() }
}

const loadVersions = async (
  connection: Awaited<ReturnType<ReturnType<typeof databasePool>["getConnection"]>>,
  ids: string[],
) => {
  if (ids.length === 0) return [] as DbVersion[]
  if (new Set(ids).size !== ids.length) return undefined
  const placeholders = ids.map(() => "?").join(",")
  const rows = await connection.query<DbVersion[]>(
    `SELECT v.id AS versionId, v.guideline_id AS guidelineId, g.name AS guidelineName, v.label AS versionLabel
     FROM style_guideline_versions v JOIN style_guidelines g ON g.id=v.guideline_id WHERE v.id IN (${placeholders})`, ids,
  )
  if (rows.length !== ids.length || new Set(rows.map(({ guidelineId }) => guidelineId)).size !== rows.length) return undefined
  const byId = new Map(rows.map((row) => [row.versionId, row]))
  return ids.map((id) => byId.get(id)!)
}

const defaultVersion = async (connection: Awaited<ReturnType<ReturnType<typeof databasePool>["getConnection"]>>) => {
  const rows = await connection.query<Array<{ versionId: string | null }>>(
    `SELECT COALESCE(dv.version_id, latest.id) AS versionId
     FROM style_guideline_settings s
     LEFT JOIN style_guideline_default_versions dv ON dv.guideline_id=s.default_guideline_id
     LEFT JOIN style_guideline_versions latest ON latest.id=(
       SELECT v2.id FROM style_guideline_versions v2 WHERE v2.guideline_id=s.default_guideline_id ORDER BY v2.label DESC LIMIT 1
     )
     WHERE s.id='00000000-0000-0000-0000-000000000001' LIMIT 1`,
  )
  return rows[0]?.versionId ?? null
}

const loadRestrictions = async (
  connection: Awaited<ReturnType<ReturnType<typeof databasePool>["getConnection"]>>,
  competitionId: string,
) => connection.query<DbRestriction[]>(
  "SELECT version_id AS versionId, category_number AS categoryNumber FROM competition_style_categories WHERE competition_id=? ORDER BY version_id, category_number",
  [competitionId],
)

const validateRestrictions = async (
  connection: Awaited<ReturnType<ReturnType<typeof databasePool>["getConnection"]>>,
  selections: NonNullable<CompetitionWrite["styleCategorySelections"]>,
  versions: DbVersion[],
) => {
  const normalizedSelections = selections.map(({ versionId, categoryNumbers }) => ({ versionId: versionId.toLowerCase(), categoryNumbers }))
  if (new Set(normalizedSelections.map(({ versionId }) => versionId)).size !== normalizedSelections.length) return undefined
  const allowedVersions = new Set(versions.map(({ versionId }) => versionId.toLowerCase()))
  const categoryNumbers: DbRestriction[] = []
  for (const { versionId, categoryNumbers: numbers } of normalizedSelections) {
    if (!allowedVersions.has(versionId) || numbers.length === 0 || new Set(numbers).size !== numbers.length || numbers.some((n) => n < 1)) return undefined
    categoryNumbers.push(...numbers.map((categoryNumber) => ({ versionId, categoryNumber })))
  }
  if (categoryNumbers.length === 0) return []
  const byVersion = new Map<string, Set<number>>()
  for (const item of categoryNumbers) byVersion.set(item.versionId, new Set([...(byVersion.get(item.versionId) ?? []), item.categoryNumber]))
  for (const [versionId, numbers] of byVersion) {
    const placeholders = [...numbers].map(() => "?").join(",")
    const existing = await connection.query<Array<{ categoryNumber: number }>>(
      `SELECT category_number AS categoryNumber FROM style_categories WHERE version_id=? AND category_number IN (${placeholders})`,
      [versionId, ...numbers],
    )
    if (existing.length !== numbers.size) return undefined
  }
  return categoryNumbers
}

export const syncCompetitionJudgingSites = async (
  connection: Awaited<ReturnType<ReturnType<typeof databasePool>["getConnection"]>>,
  competitionId: string,
) => {
  await connection.query(
    `DELETE FROM judging_sites WHERE competition_id=?
     AND NOT EXISTS (SELECT 1 FROM judging_rounds r WHERE r.site_id=judging_sites.id)
     AND NOT EXISTS (SELECT 1 FROM judging_panels p WHERE p.site_id=judging_sites.id)
     AND NOT EXISTS (
       SELECT 1 FROM beer_entries e JOIN beer_styles bs ON bs.id=e.style_id
       JOIN style_categories c ON c.id=bs.category_id
       WHERE e.competition_id=judging_sites.competition_id AND c.version_id=judging_sites.version_id
         AND c.category_number=judging_sites.category_number
     )`, [competitionId],
  )
  await connection.query(
    `INSERT INTO judging_sites (id, competition_id, version_id, category_number, name)
     SELECT UUID(), e.competition_id, c.version_id, c.category_number, c.name
     FROM beer_entries e JOIN beer_styles bs ON bs.id=e.style_id
     JOIN style_categories c ON c.id=bs.category_id
     LEFT JOIN judging_sites s ON s.competition_id=e.competition_id AND s.version_id=c.version_id AND s.category_number=c.category_number
     WHERE e.competition_id=? AND s.id IS NULL
     GROUP BY e.competition_id, c.version_id, c.category_number, c.name`, [competitionId],
  )
}

const copyJudgingSetup = async (
  connection: Awaited<ReturnType<ReturnType<typeof databasePool>["getConnection"]>>,
  sourceCompetitionId: string,
  targetCompetitionId: string,
) => {
  const sourceSites = await connection.query<Array<{ id: string; versionId: string; categoryNumber: number; name: string }>>(
    "SELECT id, version_id AS versionId, category_number AS categoryNumber, name FROM judging_sites WHERE competition_id=? ORDER BY id", [sourceCompetitionId],
  )
  const siteIds = new Map<string, string>()
  for (const site of sourceSites) {
    const id = randomUUID()
    siteIds.set(site.id, id)
    await connection.query("INSERT INTO judging_sites (id, competition_id, version_id, category_number, name) VALUES (?, ?, ?, ?, ?)",
      [id, targetCompetitionId, site.versionId, site.categoryNumber, site.name])
    await connection.query("INSERT INTO judging_site_judges (site_id, judge_id) SELECT ?, judge_id FROM judging_site_judges WHERE site_id=?",
      [id, site.id])
  }
  const panels = await connection.query<Array<{ id: string; siteId: string | null; name: string }>>(
    "SELECT id, site_id AS siteId, name FROM judging_panels WHERE competition_id=? ORDER BY id", [sourceCompetitionId],
  )
  const panelIds = new Map<string, string>()
  for (const panel of panels) {
    const id = randomUUID()
    panelIds.set(panel.id, id)
    await connection.query("INSERT INTO judging_panels (id, competition_id, site_id, name) VALUES (?, ?, ?, ?)",
      [id, targetCompetitionId, panel.siteId ? siteIds.get(panel.siteId) ?? null : null, panel.name])
    await connection.query("INSERT INTO judging_panel_members (panel_id, judge_id, member_position) SELECT ?, judge_id, member_position FROM judging_panel_members WHERE panel_id=?",
      [id, panel.id])
  }
}

const loadStageRows = async (
  connection: Awaited<ReturnType<ReturnType<typeof databasePool>["getConnection"]>>,
  competitionId: string,
) => connection.query<StageRow[]>(
  "SELECT stage, stage_position AS stagePosition, advance_count AS advanceCount FROM competition_judging_stages WHERE competition_id=?",
  [competitionId],
)

const stageDetails = (rows: StageRow[]) => {
  const ordered = rows.filter(({ stagePosition }) => stagePosition !== null).sort((a, b) => a.stagePosition! - b.stagePosition!).map(({ stage }) => stage)
  return {
    judgingStages: ordered,
    preliminaryAdvances: rows.find(({ stage }) => stage === "PRELIMINARY")?.advanceCount ?? 1,
    categoryFinalAdvances: rows.find(({ stage }) => stage === "CATEGORY_FINAL")?.advanceCount ?? 1,
  }
}

const loadDetails = async (
  connection: Awaited<ReturnType<ReturnType<typeof databasePool>["getConnection"]>>,
  competitionId: string,
): Promise<CompetitionDetails | undefined> => {
  const rows = await connection.query<DbCompetition[]>(
    `SELECT id, organization_id AS organizationId, organizer_id AS organizerId, name, event_date AS eventDate, description,
       registration_deadline AS registrationDeadline, share_category_reviews AS shareCategoryReviews,
       show_judge_names AS showJudgeNames, status, open_to_all_brewers AS openToAllBrewers
     FROM competitions WHERE id=? LIMIT 1`, [competitionId],
  )
  const competition = rows[0]
  if (!competition) return undefined
  const [versionIds, restrictions, stages, organizers, entryRows, judgedRows, readyRows, defaultRows] = await Promise.all([
    connection.query<Array<{ versionId: string }>>("SELECT version_id AS versionId FROM competition_style_versions WHERE competition_id=?", [competitionId]),
    loadRestrictions(connection, competitionId),
    loadStageRows(connection, competitionId),
    connection.query<Array<{ userId: string }>>("SELECT user_id AS userId FROM competition_organizers WHERE competition_id=? ORDER BY user_id", [competitionId]),
    connection.query<Array<{ found: number | boolean }>>("SELECT EXISTS(SELECT 1 FROM beer_entries WHERE competition_id=?) AS found", [competitionId]),
    connection.query<Array<{ found: number | boolean }>>(
      `SELECT EXISTS(SELECT 1 FROM judging_assignments a JOIN beer_entries e ON e.id=a.entry_id
       WHERE e.competition_id=? AND a.score IS NOT NULL) AS found`, [competitionId],
    ),
    connection.query<Array<{ ready: number | boolean }>>(
      `SELECT EXISTS(SELECT 1 FROM judging_rounds r JOIN judging_sites s ON s.id=r.site_id WHERE s.competition_id=?)
       AND NOT EXISTS(SELECT 1 FROM beer_entries e WHERE e.competition_id=? AND NOT EXISTS(
         SELECT 1 FROM judging_round_entries re WHERE re.competition_id=e.competition_id AND re.entry_id=e.id
       )) AS ready`, [competitionId, competitionId],
    ),
    connection.query<Array<{ id: string | null }>>("SELECT default_guideline_id AS id FROM style_guideline_settings WHERE id='00000000-0000-0000-0000-000000000001' LIMIT 1"),
  ])
  const versions = await loadVersions(connection, versionIds.map(({ versionId }) => versionId)) ?? []
  const restrictionMap = new Map<string, number[]>()
  for (const item of restrictions) restrictionMap.set(item.versionId, [...(restrictionMap.get(item.versionId) ?? []), item.categoryNumber])
  const defaultId = defaultRows[0]?.id
  versions.sort((a, b) => Number(b.guidelineId === defaultId) - Number(a.guidelineId === defaultId) ||
    (a.guidelineName < b.guidelineName ? -1 : a.guidelineName > b.guidelineName ? 1 : 0))
  const stage = stageDetails(stages)
  return {
    organizationId: competition.organizationId,
    openToAllBrewers: bool(competition.openToAllBrewers),
    id: competition.id,
    organizerId: competition.organizerId,
    name: competition.name,
    eventDate: asDate(competition.eventDate),
    description: competition.description,
    styleVersions: versions.map(({ versionId, guidelineId, guidelineName, versionLabel }) => ({
      guidelineId, guidelineName, versionId, versionLabel, categoryNumbers: restrictionMap.get(versionId) ?? [],
    })),
    coOrganizerIds: organizers.map(({ userId }) => userId).sort(compareUuid),
    judgingStages: stage.judgingStages,
    preliminaryAdvances: stage.preliminaryAdvances,
    categoryFinalAdvances: stage.categoryFinalAdvances,
    registrationDeadline: asDate(competition.registrationDeadline),
    shareCategoryReviews: bool(competition.shareCategoryReviews),
    showJudgeNames: bool(competition.showJudgeNames),
    status: competition.status,
    hasEntries: bool(entryRows[0]?.found),
    hasJudgingBeenDone: bool(judgedRows[0]?.found),
    readyForJudging: bool(readyRows[0]?.ready),
  }
}

export const getCompetitionDetails = async (actorId: string, competitionId: string) => {
  const connection = await databasePool().getConnection()
  try {
    const actors = await connection.query<Array<{ id: string; locked: number | boolean }>>(
      "SELECT id, locked FROM app_users WHERE id=? LIMIT 1", [actorId],
    )
    if (actors.length === 0) return "unauthorized" as const
    if (bool(actors[0].locked)) return "unauthorized" as const
    if (!await actorSessionAllowed(connection, actorId)) return "unauthorized" as const
    const competitions = await connection.query<Array<DbCompetition & { organizationLocked: number | boolean | null }>>(
      `SELECT c.id, c.organization_id AS organizationId, c.organizer_id AS organizerId, c.name, c.event_date AS eventDate,
         c.description, c.registration_deadline AS registrationDeadline, c.share_category_reviews AS shareCategoryReviews,
         c.show_judge_names AS showJudgeNames, c.status, c.open_to_all_brewers AS openToAllBrewers,
         o.locked AS organizationLocked
       FROM competitions c LEFT JOIN organizations o ON o.id=c.organization_id WHERE c.id=? LIMIT 1`, [competitionId],
    )
    const competition = competitions[0]
    if (!competition) return "not-found" as const
    const master = await actorIsMaster(connection, actorId)
    if (competition.organizationId && bool(competition.organizationLocked)) return "not-found" as const
    if (!master && !userMatchesTenant(actorId, competition.organizationId)) return "not-found" as const
    if (!master && !bool(competition.openToAllBrewers)) {
      const memberships = await connection.query<Array<{ id: string }>>(
        "SELECT user_id AS id FROM organization_memberships WHERE user_id=? AND organization_id=? LIMIT 1",
        [actorId, competition.organizationId],
      )
      if (memberships.length === 0) return "not-found" as const
    }
    return await loadDetails(connection, competitionId) ?? "not-found"
  } finally {
    connection.release()
  }
}

export const listCompetitionPage = async (actorId: string, options: {
  organizationId?: string
  archived?: boolean
  page: number
  size: number
  search: string
  sort: string
  direction: string
}) => {
  const page = normalizePageIndex(options.page)
  const connection = await databasePool().getConnection()
  try {
    const actors = await connection.query<Array<{ id: string; locked: number | boolean }>>(
      "SELECT id, locked FROM app_users WHERE id=? LIMIT 1", [actorId],
    )
    if (actors.length === 0) return "unauthorized" as const
    if (bool(actors[0].locked)) return "unauthorized" as const
    if (!await actorSessionAllowed(connection, actorId)) return "unauthorized" as const
    const master = await actorIsMaster(connection, actorId)
    const demoActor = isDemoFixtureUser(actorId)
    if (options.organizationId && !master && isDemoOrganization(options.organizationId) !== demoActor) return "forbidden" as const
    const memberships = await connection.query<Array<{ organizationId: string; role: string }>>(
      "SELECT organization_id AS organizationId, role FROM organization_memberships WHERE user_id=?", [actorId],
    )
    const organizationIds = [...new Set(memberships.map(({ organizationId }) => organizationId))]
    const adminOrganizationIds = [...new Set(memberships.filter(({ role }) => role === "ADMIN").map(({ organizationId }) => organizationId))]
    if (options.organizationId && !master && !organizationIds.includes(options.organizationId)) return "forbidden" as const

    const conditions: string[] = [
      `(c.open_to_all_brewers=TRUE OR c.organization_id IN (${organizationIds.length ? organizationIds.map(() => "?").join(",") : "NULL"})${master ? " OR TRUE" : ""})`,
      "(o.id IS NULL OR o.locked=FALSE)",
    ]
    const values: (string | number)[] = [...organizationIds]
    if (!master) {
      conditions.push(demoActor ? "c.organization_id=?" : "(c.organization_id IS NULL OR c.organization_id<>?)")
      values.push(demoOrganizationId)
    }
    if (options.organizationId) {
      conditions.push("(?=TRUE OR c.open_to_all_brewers=TRUE OR c.organization_id=?)")
      values.push(master ? 1 : 0, options.organizationId)
    }
    if (options.search) {
      conditions.push("LOWER(c.name) LIKE LOWER(?)")
      values.push(`%${options.search.trim()}%`)
    }
    if (options.archived !== undefined) {
      conditions.push(options.archived ? "c.status='ARCHIVED'" : "c.status<>'ARCHIVED'")
    }
    conditions.push(`(c.status<>'ARCHIVED'${master ? " OR TRUE" : ""}${adminOrganizationIds.length ? ` OR c.organization_id IN (${adminOrganizationIds.map(() => "?").join(",")})` : ""}
      OR EXISTS(SELECT 1 FROM beer_entries e WHERE e.competition_id=c.id AND e.brewer_id=?)
      OR EXISTS(SELECT 1 FROM judging_assignments a JOIN beer_entries e ON e.id=a.entry_id WHERE e.competition_id=c.id AND a.judge_id=?))`)
    values.push(...adminOrganizationIds, actorId, actorId)
    const where = conditions.join(" AND ")
    const countRows = await connection.query<Array<{ total: number | bigint }>>(
      `SELECT COUNT(*) AS total FROM competitions c LEFT JOIN organizations o ON o.id=c.organization_id WHERE ${where}`, values,
    )
    const totalItems = Number(countRows[0]?.total ?? 0)
    const sortColumn = options.sort === "date" ? "c.event_date" : "c.name"
    const sortDirection = options.direction.toLowerCase() === "desc" ? "DESC" : "ASC"
    const ids = await connection.query<Array<{ id: string }>>(
      `SELECT c.id FROM competitions c LEFT JOIN organizations o ON o.id=c.organization_id WHERE ${where}
       ORDER BY ${sortColumn} ${sortDirection}, c.id ASC LIMIT ? OFFSET ?`,
      [...values, options.size, page * options.size],
    )
    const items: CompetitionDetails[] = []
    for (const { id } of ids) {
      const details = await loadDetails(connection, id)
      if (details) items.push(details)
    }
    return {
      items,
      page,
      size: options.size,
      totalItems,
      totalPages: Math.ceil(totalItems / options.size),
    }
  } finally {
    connection.release()
  }
}

export const listCompetitions = async (actorId: string, organizationId?: string) => {
  const connection = await databasePool().getConnection()
  try {
    const actors = await connection.query<Array<{
      id: string
      locked: number | boolean
      isMaster: number | boolean
      hasMembership: number | boolean
      hasUnlockedMembership: number | boolean
    }>>(
      `SELECT u.id, u.locked,
         EXISTS(SELECT 1 FROM user_roles ur WHERE ur.user_id=u.id AND ur.role='MASTER') AS isMaster,
         EXISTS(SELECT 1 FROM organization_memberships om WHERE om.user_id=u.id) AS hasMembership,
         EXISTS(SELECT 1 FROM organization_memberships om JOIN organizations member_org ON member_org.id=om.organization_id
                WHERE om.user_id=u.id AND member_org.locked=FALSE) AS hasUnlockedMembership
       FROM app_users u WHERE u.id=? LIMIT 1`, [actorId],
    )
    if (actors.length === 0) return "unauthorized" as const
    const actor = actors[0]
    const master = bool(actor.isMaster)
    if (bool(actor.locked) || (!master && bool(actor.hasMembership) && !bool(actor.hasUnlockedMembership))) {
      return "unauthorized" as const
    }
    const memberships = await connection.query<Array<{ organizationId: string; role: string }>>(
      "SELECT organization_id AS organizationId, role FROM organization_memberships WHERE user_id=?", [actorId],
    )
    const demoActor = isDemoFixtureUser(actorId)
    if (organizationId && !master && isDemoOrganization(organizationId) !== demoActor) return "forbidden" as const
    if (organizationId && !master && !memberships.some(({ organizationId: memberOrganizationId }) => memberOrganizationId === organizationId)) {
      return "forbidden" as const
    }
    const adminOrganizationIds = [...new Set(memberships.filter(({ role }) => role === "ADMIN").map(({ organizationId: id }) => id))]
    const conditions = ["(o.id IS NULL OR o.locked=FALSE)"]
    const values: (string | number)[] = []
    if (!master) {
      conditions.push(demoActor ? "c.organization_id=?" : "(c.organization_id IS NULL OR c.organization_id<>?)")
      values.push(demoOrganizationId)
      if (organizationId) {
        conditions.push("(c.open_to_all_brewers=TRUE OR c.organization_id=?)")
        values.push(organizationId)
      } else {
        conditions.push("c.open_to_all_brewers=TRUE")
      }
      conditions.push(`(c.status<>'ARCHIVED'${adminOrganizationIds.length ? ` OR c.organization_id IN (${adminOrganizationIds.map(() => "?").join(",")})` : ""}
        OR EXISTS(SELECT 1 FROM beer_entries e WHERE e.competition_id=c.id AND e.brewer_id=?)
        OR EXISTS(SELECT 1 FROM judging_assignments a JOIN beer_entries e ON e.id=a.entry_id WHERE e.competition_id=c.id AND a.judge_id=?))`)
      values.push(...adminOrganizationIds, actorId, actorId)
    }
    const rows = await connection.query<Array<{ id: string }>>(
      `SELECT c.id FROM competitions c LEFT JOIN organizations o ON o.id=c.organization_id
       WHERE ${conditions.join(" AND ")} ORDER BY c.name ASC, c.id ASC`, values,
    )
    const details: CompetitionDetails[] = []
    for (const { id } of rows) {
      const competition = await loadDetails(connection, id)
      if (competition) details.push(competition)
    }
    return details
  } finally {
    connection.release()
  }
}

export const listCompetitionArchiveAccess = async (actorId: string, organizationId?: string) => {
  const connection = await databasePool().getConnection()
  try {
    const actors = await connection.query<Array<{
      id: string
      locked: number | boolean
      isMaster: number | boolean
      hasMembership: number | boolean
      hasUnlockedMembership: number | boolean
    }>>(
      `SELECT u.id, u.locked,
         EXISTS(SELECT 1 FROM user_roles ur WHERE ur.user_id=u.id AND ur.role='MASTER') AS isMaster,
         EXISTS(SELECT 1 FROM organization_memberships om WHERE om.user_id=u.id) AS hasMembership,
         EXISTS(SELECT 1 FROM organization_memberships om JOIN organizations member_org ON member_org.id=om.organization_id
                WHERE om.user_id=u.id AND member_org.locked=FALSE) AS hasUnlockedMembership
       FROM app_users u WHERE u.id=? LIMIT 1`, [actorId],
    )
    if (actors.length === 0) return "unauthorized" as const
    const actor = actors[0]
    if (bool(actor.locked) || (!bool(actor.isMaster) && bool(actor.hasMembership) && !bool(actor.hasUnlockedMembership))) {
      return "unauthorized" as const
    }
    const master = await actorIsMaster(connection, actorId)
    const memberships = await connection.query<Array<{ organizationId: string; role: string }>>(
      "SELECT organization_id AS organizationId, role FROM organization_memberships WHERE user_id=?", [actorId],
    )
    const demoActor = isDemoFixtureUser(actorId)
    if (organizationId && !master && isDemoOrganization(organizationId) !== demoActor) return "forbidden" as const
    if (organizationId && !master && !memberships.some(({ organizationId: memberOrganizationId }) => memberOrganizationId === organizationId)) {
      return "forbidden" as const
    }
    const adminOrganizationIds = [...new Set(memberships.filter(({ role }) => role === "ADMIN").map(({ organizationId: id }) => id))]
    const conditions = ["c.status='ARCHIVED'", "(o.id IS NULL OR o.locked=FALSE)"]
    const values: (string | number)[] = []
    if (!master) {
      conditions.push(demoActor ? "c.organization_id=?" : "(c.organization_id IS NULL OR c.organization_id<>?)")
      values.push(demoOrganizationId)
      if (organizationId) {
        conditions.push("(c.open_to_all_brewers=TRUE OR c.organization_id=?)")
        values.push(organizationId)
      } else {
        conditions.push("c.open_to_all_brewers=TRUE")
      }
    }
    const canAccess = master ? "TRUE" : `(
      ${adminOrganizationIds.length ? `c.organization_id IN (${adminOrganizationIds.map(() => "?").join(",")}) OR ` : ""}
      EXISTS(SELECT 1 FROM beer_entries e WHERE e.competition_id=c.id AND e.brewer_id=?) OR
      EXISTS(SELECT 1 FROM judging_assignments a JOIN beer_entries e ON e.id=a.entry_id WHERE e.competition_id=c.id AND a.judge_id=?))`
    const accessValues: (string | number)[] = master ? [] : [...adminOrganizationIds, actorId, actorId]
    const rows = await connection.query<Array<{ competitionId: string; canAccess: number | boolean }>>(
      `SELECT c.id AS competitionId, ${canAccess} AS canAccess
       FROM competitions c LEFT JOIN organizations o ON o.id=c.organization_id WHERE ${conditions.join(" AND ")}
       ORDER BY c.name ASC, c.id ASC`,
      [...accessValues, ...values],
    )
    return rows.map(({ competitionId, canAccess }) => ({ competitionId, canAccess: bool(canAccess) })) satisfies CompetitionArchiveAccess[]
  } finally {
    connection.release()
  }
}

export const listMyJudgeAssignmentCompetitionIds = async (actorId: string) => {
  const pool = databasePool()
  const actors = await pool.query<Array<{
    id: string
    locked: number | boolean
    isMaster: number | boolean
    hasMembership: number | boolean
    hasUnlockedMembership: number | boolean
  }>>(
    `SELECT u.id, u.locked,
       EXISTS(SELECT 1 FROM user_roles ur WHERE ur.user_id=u.id AND ur.role='MASTER') AS isMaster,
       EXISTS(SELECT 1 FROM organization_memberships om WHERE om.user_id=u.id) AS hasMembership,
       EXISTS(SELECT 1 FROM organization_memberships om JOIN organizations member_org ON member_org.id=om.organization_id
              WHERE om.user_id=u.id AND member_org.locked=FALSE) AS hasUnlockedMembership
     FROM app_users u WHERE u.id=? LIMIT 1`, [actorId],
  )
  if (actors.length === 0) return "unauthorized" as const
  const actor = actors[0]
  if (bool(actor.locked) || (!bool(actor.isMaster) && bool(actor.hasMembership) && !bool(actor.hasUnlockedMembership))) {
    return "unauthorized" as const
  }
  const rows = await pool.query<Array<{ competitionId: string }>>(
    `SELECT DISTINCT e.competition_id AS competitionId FROM judging_assignments a
     JOIN beer_entries e ON e.id=a.entry_id JOIN competitions c ON c.id=e.competition_id
     WHERE a.judge_id=? AND ${isDemoFixtureUser(actorId) ? "c.organization_id=?" : "(c.organization_id IS NULL OR c.organization_id<>?)"}
     ORDER BY e.competition_id`, [actorId, demoOrganizationId],
  )
  return rows.map(({ competitionId }) => competitionId)
}

const requestedStageSettings = (write: CompetitionWrite, fallback?: ReturnType<typeof stageDetails>) => {
  if (write.judgingStages !== undefined && write.judgingStages.length === 0) return undefined
  // CompetitionWrite defaults omitted judgingStages to every stage in Spring.
  const stages = write.judgingStages?.length ? write.judgingStages : fallback?.judgingStages ?? allStages
  if (new Set(stages).size !== stages.length || stages.some((stage, i) => allStages.indexOf(stage) <= (i === 0 ? -1 : allStages.indexOf(stages[i - 1])))) return undefined
  return {
    stages,
    preliminary: write.preliminaryAdvances ?? fallback?.preliminaryAdvances ?? 1,
    categoryFinal: write.categoryFinalAdvances ?? fallback?.categoryFinalAdvances ?? 1,
  }
}

const insertStages = async (
  connection: Awaited<ReturnType<ReturnType<typeof databasePool>["getConnection"]>>,
  competitionId: string,
  stages: JudgingStage[],
  preliminary: number,
  categoryFinal: number,
) => {
  for (const stage of allStages) {
    await connection.query(
      "INSERT INTO competition_judging_stages (competition_id, stage, stage_position, advance_count) VALUES (?, ?, ?, ?)",
      [competitionId, stage, stages.includes(stage) ? stages.indexOf(stage) + 1 : null, stage === "PRELIMINARY" ? preliminary : stage === "CATEGORY_FINAL" ? categoryFinal : null],
    )
  }
}

const insertStyleSelection = async (
  connection: Awaited<ReturnType<ReturnType<typeof databasePool>["getConnection"]>>,
  competitionId: string,
  versions: DbVersion[],
  restrictions: DbRestriction[],
) => {
  for (const version of versions) {
    await connection.query("INSERT INTO competition_style_versions (competition_id, version_id) VALUES (?, ?)", [competitionId, version.versionId])
  }
  for (const item of restrictions) {
    await connection.query(
      "INSERT INTO competition_style_categories (competition_id, version_id, category_number) VALUES (?, ?, ?)",
      [competitionId, item.versionId, item.categoryNumber],
    )
  }
}

const sourceSelection = async (
  connection: Awaited<ReturnType<ReturnType<typeof databasePool>["getConnection"]>>,
  competitionId: string,
) => {
  const versions = await connection.query<Array<{ versionId: string }>>(
    "SELECT version_id AS versionId FROM competition_style_versions WHERE competition_id=? ORDER BY version_id", [competitionId],
  )
  return {
    versions: await loadVersions(connection, versions.map(({ versionId }) => versionId)) ?? [],
    restrictions: await loadRestrictions(connection, competitionId),
    stages: stageDetails(await loadStageRows(connection, competitionId)),
    competition: (await connection.query<Array<DbCompetition & { shareCategoryReviews: number | boolean; showJudgeNames: number | boolean }>>(
      `SELECT id, organization_id AS organizationId, organizer_id AS organizerId, name, event_date AS eventDate, description,
       registration_deadline AS registrationDeadline, share_category_reviews AS shareCategoryReviews,
       show_judge_names AS showJudgeNames, status, open_to_all_brewers AS openToAllBrewers FROM competitions WHERE id=?`, [competitionId],
    ))[0],
  }
}

export const createCompetition = async (actorId: string, write: CompetitionWrite) => {
  if (write.judgingStages !== undefined && write.judgingStages.length === 0) return "invalid" as const
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const org = await resolveOrganization(connection, actorId, write.organizationId)
    if (org.type !== "ok") { await connection.rollback(); return org.type }
    if (write.status !== "PLANNING" && write.status !== "REGISTRATION") { await connection.rollback(); return "invalid-status" as const }
    let source: Awaited<ReturnType<typeof sourceSelection>> | undefined
    if (write.copyFromCompetitionId) {
      const sourceAccess = await manageCompetition(connection, actorId, write.copyFromCompetitionId)
      if (sourceAccess.type !== "ok") { await connection.rollback(); return sourceAccess.type }
      if (!organizationsShareTenant(sourceAccess.competition.organizationId, org.organizationId)) {
        await connection.rollback(); return "forbidden" as const
      }
      source = await sourceSelection(connection, write.copyFromCompetitionId)
    }
    const stageSettings = source
      ? { stages: source.stages.judgingStages, preliminary: source.stages.preliminaryAdvances, categoryFinal: source.stages.categoryFinalAdvances }
      : requestedStageSettings(write)
    if (!stageSettings) { await connection.rollback(); return "invalid" as const }
    let versions: DbVersion[]
    if (source) versions = source.versions
    else if (write.styleVersionIds?.length) {
      const loaded = await loadVersions(connection, write.styleVersionIds)
      if (!loaded) { await connection.rollback(); return "invalid" as const }
      versions = loaded
    } else {
      const id = await defaultVersion(connection)
      versions = id ? await loadVersions(connection, [id]) ?? [] : []
    }
    const restrictions = source
      ? source.restrictions.filter(({ versionId }) => versions.some((version) => version.versionId === versionId))
      : await validateRestrictions(connection, write.styleCategorySelections ?? [], versions)
    if (!restrictions) { await connection.rollback(); return "invalid" as const }
    const id = randomUUID()
    const name = write.name.trim()
    if (!name || name.length > 160 || (write.description?.length ?? 0) > 8000) { await connection.rollback(); return "invalid" as const }
    await connection.query(
      `INSERT INTO competitions (id, organization_id, open_to_all_brewers, organizer_id, name, event_date, description,
       registration_deadline, share_category_reviews, show_judge_names, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, org.organizationId, write.openToAllBrewers ?? false, actorId, name, write.eventDate ?? null, write.description?.trim() || null,
        write.registrationDeadline ?? null, write.shareCategoryReviews ?? source?.competition?.shareCategoryReviews ?? false,
        write.showJudgeNames ?? source?.competition?.showJudgeNames ?? false, write.status],
    )
    await insertStages(connection, id, stageSettings.stages, stageSettings.preliminary, stageSettings.categoryFinal)
    await insertStyleSelection(connection, id, versions, restrictions)
    if (source) await copyJudgingSetup(connection, write.copyFromCompetitionId!, id)
    const result = await loadDetails(connection, id)
    await connection.commit()
    return result ?? "not-found"
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

const transitionAllowed = (
  current: CompetitionStatus,
  requested: CompetitionStatus,
  entries: boolean,
  judged: boolean,
  readyForJudging: boolean,
  deadline: string | Date | null,
) => {
  if (current === requested) return true
  if (current === "PLANNING") return requested === "REGISTRATION"
  if (current === "REGISTRATION") return requested === "JUDGING" && readyForJudging || requested === "PLANNING" && !entries
  if (current === "JUDGING") {
    const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Oslo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date())
    return requested === "COMPLETED" || requested === "REGISTRATION" && !judged && (!deadline || (asDate(deadline) ?? "") >= today)
  }
  if (current === "COMPLETED") return requested === "JUDGING" || requested === "ARCHIVED"
  return current === "ARCHIVED" && requested === "COMPLETED"
}

export const updateCompetition = async (actorId: string, competitionId: string, write: CompetitionWrite) => {
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const managed = await manageCompetition(connection, actorId, competitionId, true)
    if (managed.type !== "ok") { await connection.rollback(); return managed.type }
    const current = managed.competition
    const organization = await resolveOrganization(connection, actorId, write.organizationId)
    if (organization.type !== "ok") { await connection.rollback(); return organization.type }
    if (!organizationsShareTenant(current.organizationId, organization.organizationId)) {
      await connection.rollback(); return "forbidden" as const
    }
    if (!isCompetitionStatus(write.status)) { await connection.rollback(); return "invalid" as const }
    const stageRows = await loadStageRows(connection, competitionId)
    const oldStages = stageDetails(stageRows)
    const requestedStages = requestedStageSettings(write, oldStages)
    if (!requestedStages) { await connection.rollback(); return "invalid" as const }
    const rounds = await connection.query<Array<{ siteId: string }>>(
      "SELECT site_id AS siteId FROM judging_rounds WHERE competition_id=?", [competitionId],
    )
    const stageChanged = requestedStages.stages.join(",") !== oldStages.judgingStages.join(",") ||
      requestedStages.preliminary !== oldStages.preliminaryAdvances || requestedStages.categoryFinal !== oldStages.categoryFinalAdvances
    if (stageChanged && rounds.length > 0) { await connection.rollback(); return "stages-locked" as const }
    const styleVersionIds = write.styleVersionIds ?? []
    const versions = await loadVersions(connection, styleVersionIds)
    if (!versions) { await connection.rollback(); return "invalid" as const }
    const restrictions = await validateRestrictions(connection, write.styleCategorySelections ?? [], versions)
    if (!restrictions) { await connection.rollback(); return "invalid" as const }
    const [usedVersions, usedCategories, entryRows, judgedRows, readyRows, currentVersions, currentRestrictions] = await Promise.all([
      connection.query<Array<{ versionId: string }>>("SELECT DISTINCT style_version_id AS versionId FROM beer_entries WHERE competition_id=?", [competitionId]),
      connection.query<DbRestriction[]>(
        `SELECT DISTINCT e.style_version_id AS versionId, sc.category_number AS categoryNumber
         FROM beer_entries e JOIN beer_styles bs ON bs.id=e.style_id AND bs.version_id=e.style_version_id
         JOIN style_categories sc ON sc.id=bs.category_id WHERE e.competition_id=?`, [competitionId],
      ),
      connection.query<Array<{ found: number | boolean }>>("SELECT EXISTS(SELECT 1 FROM beer_entries WHERE competition_id=?) AS found", [competitionId]),
      connection.query<Array<{ found: number | boolean }>>(
        `SELECT EXISTS(SELECT 1 FROM judging_assignments a JOIN beer_entries e ON e.id=a.entry_id
         WHERE e.competition_id=? AND a.score IS NOT NULL) AS found`, [competitionId],
      ),
      connection.query<Array<{ ready: number | boolean }>>(
        `SELECT EXISTS(SELECT 1 FROM judging_rounds r JOIN judging_sites s ON s.id=r.site_id WHERE s.competition_id=?)
         AND NOT EXISTS(SELECT 1 FROM beer_entries e WHERE e.competition_id=? AND NOT EXISTS(
           SELECT 1 FROM judging_round_entries re WHERE re.competition_id=e.competition_id AND re.entry_id=e.id
         )) AS ready`, [competitionId, competitionId],
      ),
      connection.query<Array<{ versionId: string }>>("SELECT version_id AS versionId FROM competition_style_versions WHERE competition_id=?", [competitionId]),
      loadRestrictions(connection, competitionId),
    ])
    if (!transitionAllowed(
      current.status,
      write.status,
      bool(entryRows[0]?.found),
      bool(judgedRows[0]?.found),
      bool(readyRows[0]?.ready),
      current.registrationDeadline,
    )) {
      await connection.rollback(); return "invalid-status" as const
    }
    const selectedIds = new Set(versions.map(({ versionId }) => versionId))
    if (usedVersions.some(({ versionId }) => !selectedIds.has(versionId))) { await connection.rollback(); return "version-in-use" as const }
    const restrictedVersions = new Set(restrictions.map(({ versionId }) => versionId))
    if (restrictedVersions.size > 0 && usedCategories.some((used) => restrictedVersions.has(used.versionId) &&
      !restrictions.some((item) => item.versionId === used.versionId && item.categoryNumber === used.categoryNumber))) {
      await connection.rollback(); return "category-in-use" as const
    }
    const currentVersionIds = new Set(currentVersions.map(({ versionId }) => versionId))
    const sameVersions = currentVersionIds.size === selectedIds.size && [...currentVersionIds].every((id) => selectedIds.has(id))
    const sameRestrictions = currentRestrictions.length === restrictions.length && currentRestrictions.every((item) =>
      restrictions.some((other) => item.versionId === other.versionId && item.categoryNumber === other.categoryNumber))
    const unchangedCore = write.name === current.name && (write.eventDate ?? null) === asDate(current.eventDate) &&
      (write.description ?? null) === current.description &&
      (write.registrationDeadline ?? null) === asDate(current.registrationDeadline)
    if (current.status === "REGISTRATION" && (!unchangedCore || !sameVersions || !sameRestrictions)) {
      await connection.rollback(); return "read-only" as const
    }
    if (["JUDGING", "COMPLETED", "ARCHIVED"].includes(current.status) && (!unchangedCore || !sameVersions || !sameRestrictions ||
      stageChanged || (write.shareCategoryReviews != null && write.shareCategoryReviews !== bool(current.shareCategoryReviews)) ||
      (write.showJudgeNames != null && write.showJudgeNames !== bool(current.showJudgeNames)))) {
      await connection.rollback(); return "read-only" as const
    }
    const removedVersions = [...currentVersionIds].filter((id) => !selectedIds.has(id))
    if (removedVersions.length > 0 && rounds.length > 0) {
      const placeholders = removedVersions.map(() => "?").join(",")
      const siteIds = rounds.map(({ siteId }) => siteId)
      const sitePlaceholders = siteIds.map(() => "?").join(",")
      const siteRows = await connection.query<Array<{ found: number | boolean }>>(
        `SELECT EXISTS(SELECT 1 FROM judging_sites WHERE competition_id=? AND version_id IN (${placeholders}) AND id IN (${sitePlaceholders})) AS found`,
        [competitionId, ...removedVersions, ...siteIds],
      )
      if (bool(siteRows[0]?.found)) { await connection.rollback(); return "version-in-use" as const }
    }
    const name = write.name.trim()
    if (!name || name.length > 160 || (write.description?.length ?? 0) > 8000) { await connection.rollback(); return "invalid" as const }
    await connection.query(
      `UPDATE competitions SET organization_id=?, open_to_all_brewers=?, name=?, event_date=?, description=?,
       registration_deadline=?, share_category_reviews=COALESCE(?, share_category_reviews),
       show_judge_names=COALESCE(?, show_judge_names), status=? WHERE id=?`,
      [organization.organizationId, write.openToAllBrewers ?? false, name, write.eventDate ?? null,
        write.description?.trim() || null, write.registrationDeadline ?? null, write.shareCategoryReviews ?? null,
        write.showJudgeNames ?? null, write.status, competitionId],
    )
    if (stageChanged) {
      await connection.query("DELETE FROM competition_judging_stages WHERE competition_id=?", [competitionId])
      await insertStages(connection, competitionId, requestedStages.stages, requestedStages.preliminary, requestedStages.categoryFinal)
    }
    if (!sameVersions || !sameRestrictions) {
      await connection.query("DELETE FROM competition_style_categories WHERE competition_id=?", [competitionId])
      if (!sameVersions) await connection.query("DELETE FROM competition_style_versions WHERE competition_id=?", [competitionId])
      if (!sameVersions) {
        for (const version of versions) {
          await connection.query("INSERT INTO competition_style_versions (competition_id, version_id) VALUES (?, ?)", [competitionId, version.versionId])
        }
      }
      for (const item of restrictions) {
        await connection.query("INSERT INTO competition_style_categories (competition_id, version_id, category_number) VALUES (?, ?, ?)",
          [competitionId, item.versionId, item.categoryNumber])
      }
    }
    await syncCompetitionJudgingSites(connection, competitionId)
    const result = await loadDetails(connection, competitionId)
    await connection.commit()
    return result ?? "not-found"
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

export const deleteCompetition = async (actorId: string, competitionId: string) => {
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const managed = await manageCompetition(connection, actorId, competitionId, true)
    if (managed.type !== "ok") { await connection.rollback(); return managed.type }
    if (managed.competition.status !== "PLANNING") { await connection.rollback(); return "read-only" as const }
    const entries = await connection.query<Array<{ found: number | boolean }>>(
      "SELECT EXISTS(SELECT 1 FROM beer_entries WHERE competition_id=?) AS found", [competitionId],
    )
    if (bool(entries[0]?.found)) { await connection.rollback(); return "has-entries" as const }
    await connection.query("DELETE FROM competitions WHERE id=?", [competitionId])
    await connection.commit()
    return "deleted" as const
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}
