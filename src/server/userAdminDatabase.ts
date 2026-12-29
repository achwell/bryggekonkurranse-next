import "server-only"

import { databasePool } from "@/server/authDatabase"
import { createLocalAccount, type NewAccountProfile } from "@/server/authDatabase"
import { effectiveJudgeQualifications } from "@/server/judgeQualificationOrder"
import type { AdminUser, JudgeQualification, OrganizationRole, Role } from "@/api/generated/types.gen"

type UserRow = {
  id: string
  displayName: string
  first_name: string | null
  middle_name: string | null
  last_name: string | null
  address: string | null
  zip: string | null
  city: string | null
  phone: string | null
  email: string | null
  brewery_name: string | null
  judgeActive: number | boolean
  locked: number | boolean
}

const enabled = (value: number | boolean) => value === true || value === 1
const javaUuidOrderSql = (column: string) => {
  const hex = `REPLACE(LOWER(${column}), '-', '')`
  const signedNibble = (position: number) => `CASE SUBSTRING(${hex}, ${position}, 1)
    WHEN '0' THEN '8' WHEN '1' THEN '9' WHEN '2' THEN 'a' WHEN '3' THEN 'b'
    WHEN '4' THEN 'c' WHEN '5' THEN 'd' WHEN '6' THEN 'e' WHEN '7' THEN 'f'
    WHEN '8' THEN '0' WHEN '9' THEN '1' WHEN 'a' THEN '2' WHEN 'b' THEN '3'
    WHEN 'c' THEN '4' WHEN 'd' THEN '5' WHEN 'e' THEN '6' WHEN 'f' THEN '7' END`
  return `CONCAT(${signedNibble(1)}, SUBSTRING(${hex}, 2, 15), ${signedNibble(17)}, SUBSTRING(${hex}, 18, 15))`
}
const judgeQualifications = new Set<JudgeQualification>(["NORBRYGG", "BJCP", "SHBF", "OTHER", "NOT_CERTIFIED"])
const roles = new Set<Role>(["BREWER", "MASTER"])
const organizationRoles = new Set<OrganizationRole>(["ADMIN", "ORGANIZER", "JUDGE"])

export const isUserAdministrator = async (userId: string) => {
  const rows = await databasePool().query<Array<{ allowed: number | boolean; locked: number | boolean }>>(
    `SELECT u.locked, (
       EXISTS(SELECT 1 FROM user_roles ur WHERE ur.user_id = u.id AND ur.role = 'MASTER') OR
       EXISTS(SELECT 1 FROM organization_memberships om JOIN organizations o ON o.id = om.organization_id
              WHERE om.user_id = u.id AND om.role = 'ADMIN' AND o.locked = FALSE)
     ) AS allowed FROM app_users u WHERE u.id = ? LIMIT 1`,
    [userId],
  )
  return Boolean(rows[0] && !enabled(rows[0].locked) && enabled(rows[0].allowed))
}

const mapAdminUsers = async (users: UserRow[]): Promise<AdminUser[]> => {
  if (users.length === 0) return []
  const ids = users.map(({ id }) => id)
  const placeholders = ids.map(() => "?").join(",")
  const pool = databasePool()
  const [roleRows, organizationRows, qualificationRows] = await Promise.all([
    pool.query<Array<{ userId: string; role: Role }>>(
      `SELECT user_id AS userId, role FROM user_roles WHERE user_id IN (${placeholders}) ORDER BY role`, ids,
    ),
    pool.query<Array<{
      userId: string
      id: string
      name: string
      organizationNumber: string
      logoDataUrl: string | null
      role: OrganizationRole | null
    }>>(
      `SELECT om.user_id AS userId, o.id, o.name, o.organization_number AS organizationNumber,
         o.logo_data_url AS logoDataUrl, om.role
       FROM organization_memberships om JOIN organizations o ON o.id = om.organization_id
       WHERE om.user_id IN (${placeholders}) ORDER BY o.name, om.role`, ids,
    ),
    pool.query<Array<{ userId: string; qualification: JudgeQualification }>>(
      `SELECT user_id AS userId, qualification FROM user_judge_qualifications WHERE user_id IN (${placeholders}) ORDER BY qualification`, ids,
    ),
  ])
  const rolesByUser = new Map<string, Role[]>()
  for (const row of roleRows) rolesByUser.set(row.userId, [...(rolesByUser.get(row.userId) ?? []), row.role])
  const organizationsByUser = new Map<string, Map<string, AdminUser["organizations"][number]>>()
  for (const row of organizationRows) {
    const byId = organizationsByUser.get(row.userId) ?? new Map()
    const summary = byId.get(row.id) ?? {
      id: row.id,
      name: row.name,
      organizationNumber: row.organizationNumber,
      logoDataUrl: row.logoDataUrl,
      roles: [],
    }
    if (row.role && !summary.roles.includes(row.role)) summary.roles.push(row.role)
    byId.set(row.id, summary)
    organizationsByUser.set(row.userId, byId)
  }
  const qualificationsByUser = new Map<string, JudgeQualification[]>()
  for (const row of qualificationRows) {
    qualificationsByUser.set(row.userId, [...(qualificationsByUser.get(row.userId) ?? []), row.qualification])
  }
  return users.map((user) => {
    const userOrganizations = [...(organizationsByUser.get(user.id)?.values() ?? [])]
    const isJudge = userOrganizations.some((organization) => organization.roles.includes("JUDGE"))
    let userQualifications = qualificationsByUser.get(user.id) ?? []
    if (isJudge || userQualifications.length > 0) userQualifications = effectiveJudgeQualifications(userQualifications)
    const profile = {
      first_name: user.first_name,
      middle_name: user.middle_name,
      last_name: user.last_name,
      address: user.address,
      zip: user.zip,
      city: user.city,
      phone: user.phone,
      email: user.email,
      brewery_name: user.brewery_name,
      judge_qualifications: [] as JudgeQualification[],
    }
    const displayName = [user.first_name, user.middle_name, user.last_name].filter(Boolean).join(" ").trim() || user.displayName
    return {
      id: user.id,
      displayName,
      profile,
      roles: rolesByUser.get(user.id) ?? [],
      organizations: userOrganizations,
      judgeQualifications: userQualifications,
      judgeActive: enabled(user.judgeActive),
      locked: enabled(user.locked),
    }
  })
}

export const listAdminUsers = async () => {
  const users = await databasePool().query<UserRow[]>(
    `SELECT u.id, u.display_name AS displayName, u.first_name, u.middle_name, u.last_name, u.address, u.zip,
       u.city, u.phone, u.email, u.brewery_name, u.judge_active AS judgeActive, u.locked
     FROM local_accounts la JOIN app_users u ON u.id = la.user_id ORDER BY u.display_name, u.id`,
  )
  return mapAdminUsers(users)
}

export const listAdminUsersPage = async (query: {
  page: number
  size: number
  search: string
  roles: string
  sort: string
  direction: string
}) => {
  const page = Math.max(0, Math.trunc(query.page))
  const size = Math.min(100, Math.max(1, Math.trunc(query.size)))
  if (query.roles.trim() === "ingen") return { items: [], page, size, totalItems: 0, totalPages: 0 }
  const roleValues = query.roles.split(",").map((role) => role.trim()).filter((role): role is Role => roles.has(role as Role))
  const orgRoleValues = query.roles.split(",").map((role) => role.trim()).filter((role): role is OrganizationRole => organizationRoles.has(role as OrganizationRole))
  const selectedCount = roleValues.length + orgRoleValues.length
  const search = query.search.trim().toLocaleLowerCase("en-US")
  const searchPattern = `%${search}%`
  const direction = query.direction.toLowerCase() === "desc" ? "DESC" : "ASC"
  const sortColumn = query.sort === "email" ? "u.email" : "u.display_name"
  const where = `(? = '' OR LOWER(u.display_name) LIKE ? OR LOWER(COALESCE(u.email, '')) LIKE ? OR
    LOWER(COALESCE(u.first_name, '')) LIKE ? OR LOWER(COALESCE(u.last_name, '')) LIKE ?)
    AND (? = 0 OR EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id=u.id AND ur.role IN (${roleValues.map(() => "?").join(",") || "'BREWER'"}))
      OR EXISTS (SELECT 1 FROM organization_memberships om WHERE om.user_id=u.id AND om.role IN (${orgRoleValues.map(() => "?").join(",") || "'ADMIN'"})))`
  const params: unknown[] = [search, searchPattern, searchPattern, searchPattern, searchPattern, selectedCount, ...roleValues, ...orgRoleValues]
  const pool = databasePool()
  const countRows = await pool.query<Array<{ totalItems: number | bigint }>>(
    `SELECT COUNT(*) AS totalItems FROM local_accounts la JOIN app_users u ON u.id=la.user_id WHERE ${where}`,
    params,
  )
  const totalItems = Number(countRows[0]?.totalItems ?? 0)
  const userRows = await pool.query<UserRow[]>(
    `SELECT u.id, u.display_name AS displayName, u.first_name, u.middle_name, u.last_name, u.address, u.zip,
       u.city, u.phone, u.email, u.brewery_name, u.judge_active AS judgeActive, u.locked
     FROM local_accounts la JOIN app_users u ON u.id=la.user_id WHERE ${where}
     ORDER BY ${sortColumn} ${direction}, ${javaUuidOrderSql("u.id")} ASC LIMIT ? OFFSET ?`,
    [...params, size, page * size],
  )
  return { items: await mapAdminUsers(userRows), page, size, totalItems, totalPages: Math.ceil(totalItems / size) }
}

export const createAdminUser = (profile: NewAccountProfile, password: string) => createLocalAccount(profile, password)

export const updateAdminUser = async (
  userId: string,
  profile: NewAccountProfile,
  submittedRoles: Role[],
  submittedQualifications: JudgeQualification[],
) => {
  if (submittedRoles.length === 0 || submittedRoles.length > 4 || submittedRoles.some((role) => role !== "BREWER")) return "invalid" as const
  if (submittedQualifications.length > 5 || submittedQualifications.some((item) => !judgeQualifications.has(item))) return "invalid" as const
  const fields = {
    first_name: profile.first_name.trim(),
    middle_name: profile.middle_name?.trim() || null,
    last_name: profile.last_name.trim(),
    address: profile.address.trim(),
    zip: profile.zip.trim(),
    city: profile.city.trim(),
    phone: profile.phone.trim(),
    email: profile.email.trim().toLowerCase(),
    brewery_name: profile.brewery_name?.trim() || null,
  }
  if (!fields.first_name || fields.first_name.length > 100 || (fields.middle_name?.length ?? 0) > 100 ||
    !fields.last_name || fields.last_name.length > 100 || !fields.address || fields.address.length > 255 ||
    !/^[0-9]{4}$/u.test(fields.zip) || !fields.city || fields.city.length > 100 ||
    !/^\+[1-9](?: ?[0-9]){8,14}$/u.test(fields.phone) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(fields.email) ||
    fields.email.length > 254 || (fields.brewery_name?.length ?? 0) > 160) return "invalid" as const
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const rows = await connection.query<Array<{ id: string; email: string | null; isJudge: number | boolean }>>(
      `SELECT u.id, u.email, EXISTS(SELECT 1 FROM organization_memberships om WHERE om.user_id=u.id AND om.role='JUDGE') AS isJudge
       FROM app_users u JOIN local_accounts la ON la.user_id=u.id WHERE u.id=? FOR UPDATE`, [userId],
    )
    const current = rows[0]
    if (!current) { await connection.rollback(); return "not-found" as const }
    const emailRows = await connection.query<Array<{ id: string }>>(
      "SELECT id FROM app_users WHERE LOWER(email)=? AND id<>? LIMIT 1 FOR UPDATE", [fields.email, userId],
    )
    if (emailRows.length) { await connection.rollback(); return "email-conflict" as const }
    if (enabled(current.isJudge) && submittedQualifications.length > 0) {
      const selected = [...new Set(submittedQualifications)]
      if (selected.length !== submittedQualifications.length || selected.includes("NOT_CERTIFIED") && selected.length > 1) {
        await connection.rollback(); return "invalid" as const
      }
      await connection.query("DELETE FROM user_judge_qualifications WHERE user_id=?", [userId])
      for (const qualification of selected) {
        if (qualification !== "NOT_CERTIFIED") {
          await connection.query("INSERT INTO user_judge_qualifications (user_id, qualification) VALUES (?, ?)", [userId, qualification])
        }
      }
    }
    const displayName = [fields.first_name, fields.middle_name, fields.last_name].filter(Boolean).join(" ").slice(0, 255)
    await connection.query(
      `UPDATE app_users SET display_name=?, first_name=?, middle_name=?, last_name=?, address=?, zip=?, city=?, phone=?, email=?, brewery_name=?
       WHERE id=?`,
      [displayName, fields.first_name, fields.middle_name, fields.last_name, fields.address, fields.zip, fields.city, fields.phone, fields.email, fields.brewery_name, userId],
    )
    await connection.query("DELETE FROM user_roles WHERE user_id=? AND role<>'MASTER'", [userId])
    await connection.query("INSERT IGNORE INTO user_roles (user_id, role) VALUES (?, 'BREWER')", [userId])
    if (current.email?.trim().toLowerCase() !== fields.email) {
      await connection.query("UPDATE local_accounts SET reset_token_hash=NULL, reset_requested_at=NULL, reset_email=NULL WHERE user_id=?", [userId])
    }
    await connection.commit()
    return "updated" as const
  } catch (error) {
    await connection.rollback()
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY") return "email-conflict" as const
    throw error
  } finally {
    connection.release()
  }
}

export const setAdminJudgeActive = async (userId: string, active: boolean) => {
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const rows = await connection.query<Array<{ id: string; isJudge: number | boolean }>>(
      `SELECT u.id, EXISTS(SELECT 1 FROM organization_memberships om WHERE om.user_id=u.id AND om.role='JUDGE') AS isJudge
       FROM app_users u WHERE u.id=? FOR UPDATE`, [userId],
    )
    if (!rows[0]) { await connection.rollback(); return "not-found" as const }
    if (!enabled(rows[0].isJudge)) { await connection.rollback(); return "not-judge" as const }
    await connection.query("UPDATE app_users SET judge_active=? WHERE id=?", [active, userId])
    await connection.commit()
    return "updated" as const
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

export const setAdminUserLocked = async (userId: string, locked: boolean, actorId: string) => {
  if (userId === actorId) return "self" as const
  const result = await databasePool().query<{ affectedRows: number }>("UPDATE app_users SET locked=? WHERE id=?", [locked, userId])
  if (result.affectedRows > 0) return "updated" as const
  const rows = await databasePool().query<Array<{ id: string }>>("SELECT id FROM app_users WHERE id=?", [userId])
  return rows.length ? "updated" as const : "not-found" as const
}

export const deleteAdminUser = async (userId: string, actorId: string) => {
  if (userId === actorId) return "self" as const
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const rows = await connection.query<Array<{ id: string }>>(
      "SELECT u.id FROM app_users u JOIN local_accounts la ON la.user_id=u.id WHERE u.id=? FOR UPDATE", [userId],
    )
    if (rows.length === 0) { await connection.rollback(); return "not-found" as const }
    await connection.query("DELETE FROM local_accounts WHERE user_id=?", [userId])
    await connection.query("DELETE FROM app_users WHERE id=?", [userId])
    await connection.commit()
    return "deleted" as const
  } catch (error) {
    await connection.rollback()
    if (typeof error === "object" && error !== null && "code" in error &&
      (error.code === "ER_ROW_IS_REFERENCED_2" || error.code === "ER_ROW_IS_REFERENCED")) return "in-use" as const
    throw error
  } finally {
    connection.release()
  }
}
