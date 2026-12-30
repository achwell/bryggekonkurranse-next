import "server-only"

import { randomUUID } from "node:crypto"

import { databasePool } from "@/server/authDatabase"
import { userMatchesTenant } from "@/server/demoTenantBoundary"

export type OrganizationRecord = {
  id: string
  name: string
  organizationNumber: string
  logoDataUrl: string | null
  locked: boolean
}

type OrganizationRow = {
  id: string
  name: string
  organizationNumber: string
  logoDataUrl: string | null
  locked: number | boolean
}

const asOrganization = (row: OrganizationRow): OrganizationRecord => ({
  id: row.id,
  name: row.name,
  organizationNumber: row.organizationNumber,
  logoDataUrl: row.logoDataUrl,
  locked: row.locked === true || row.locked === 1,
})

export const isMasterUser = async (userId: string) => {
  const rows = await databasePool().query<Array<{ id: string }>>(
    `SELECT ur.user_id AS id FROM user_roles ur JOIN app_users u ON u.id = ur.user_id
     WHERE ur.user_id = ? AND ur.role = 'MASTER' AND u.locked = FALSE LIMIT 1`,
    [userId],
  )
  return rows.length > 0
}

export const organizationMembershipAccess = async (organizationId: string, actorId: string) => {
  const rows = await databasePool().query<Array<{ locked: number | boolean; actorLocked: number | boolean | null; memberRole: string | null }>>(
    `SELECT o.locked, (SELECT u.locked FROM app_users u WHERE u.id = ?) AS actorLocked, (
       SELECT om.role FROM organization_memberships om
       WHERE om.organization_id = o.id AND om.user_id = ? AND om.role = 'ADMIN'
       LIMIT 1
     ) AS memberRole
     FROM organizations o WHERE o.id = ? LIMIT 1`,
    [actorId, actorId, organizationId],
  )
  if (rows.length === 0) return "not-found" as const
  if (rows[0].actorLocked === null || rows[0].actorLocked === true || rows[0].actorLocked === 1) return "forbidden" as const
  if (await isMasterUser(actorId)) return "allowed" as const
  if (!userMatchesTenant(actorId, organizationId)) return "forbidden" as const
  if (rows[0].locked === true || rows[0].locked === 1 || rows[0].memberRole !== "ADMIN") return "forbidden" as const
  return "allowed" as const
}

export type OrganizationMembership = { userId: string; roles: Array<"ADMIN" | "ORGANIZER" | "JUDGE">; member: boolean }

export const listOrganizationMemberships = async (organizationId: string): Promise<OrganizationMembership[]> => {
  const rows = await databasePool().query<Array<{ userId: string; roles: string | null }>>(
    `SELECT om.user_id AS userId, GROUP_CONCAT(DISTINCT om.role ORDER BY om.role SEPARATOR ',') AS roles
     FROM organization_memberships om WHERE om.organization_id = ? GROUP BY om.user_id ORDER BY om.user_id`,
    [organizationId],
  )
  return rows.map(({ userId, roles }) => ({
    userId,
    roles: roles ? roles.split(",").filter((role): role is "ADMIN" | "ORGANIZER" | "JUDGE" =>
      role === "ADMIN" || role === "ORGANIZER" || role === "JUDGE") : [],
    member: true,
  }))
}

export const saveOrganizationMembership = async (
  organizationId: string,
  actorId: string,
  membership: OrganizationMembership,
) => {
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const organizationRows = await connection.query<Array<{ id: string }>>(
      "SELECT id FROM organizations WHERE id = ? FOR UPDATE",
      [organizationId],
    )
    if (organizationRows.length === 0) {
      await connection.rollback()
      return "organization-not-found" as const
    }
    const userRows = await connection.query<Array<{ id: string }>>(
      "SELECT id FROM app_users WHERE id = ? FOR UPDATE",
      [membership.userId],
    )
    if (userRows.length === 0) {
      await connection.rollback()
      return "user-not-found" as const
    }
    if (membership.member && !userMatchesTenant(membership.userId, organizationId)) {
      await connection.rollback()
      return "tenant-mismatch" as const
    }
    if (!await isMasterUser(actorId) && !userMatchesTenant(actorId, organizationId)) {
      await connection.rollback()
      return "tenant-mismatch" as const
    }
    await connection.query("DELETE FROM organization_memberships WHERE organization_id = ? AND user_id = ?", [organizationId, membership.userId])
    if (membership.member) {
      if (membership.roles.length === 0) {
        await connection.query(
          "INSERT INTO organization_memberships (id, organization_id, user_id, role) VALUES (?, ?, ?, NULL)",
          [randomUUID(), organizationId, membership.userId],
        )
      } else {
        for (const role of membership.roles) {
          await connection.query(
            "INSERT INTO organization_memberships (id, organization_id, user_id, role) VALUES (?, ?, ?, ?)",
            [randomUUID(), organizationId, membership.userId, role],
          )
        }
      }
    }
    await connection.commit()
    return "saved" as const
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

export const listOrganizations = async (): Promise<OrganizationRecord[]> => {
  const rows = await databasePool().query<OrganizationRow[]>(
    "SELECT id, name, organization_number AS organizationNumber, logo_data_url AS logoDataUrl, locked FROM organizations ORDER BY name",
  )
  return rows.map(asOrganization)
}

export const createOrganization = async (name: string, organizationNumber: string, logoDataUrl: string | null) => {
  const id = randomUUID()
  await databasePool().query(
    "INSERT INTO organizations (id, name, organization_number, logo_data_url) VALUES (?, ?, ?, ?)",
    [id, name, organizationNumber, logoDataUrl],
  )
  return { id, name, organizationNumber, logoDataUrl, locked: false } satisfies OrganizationRecord
}

export const updateOrganization = async (
  id: string,
  name: string,
  organizationNumber: string,
  logoDataUrl: string | null,
) => {
  const result = await databasePool().query<{ affectedRows: number }>(
    "UPDATE organizations SET name = ?, organization_number = ?, logo_data_url = ? WHERE id = ?",
    [name, organizationNumber, logoDataUrl, id],
  )
  if (result.affectedRows === 0) {
    const rows = await databasePool().query<Array<{ id: string }>>("SELECT id FROM organizations WHERE id = ?", [id])
    if (rows.length === 0) return undefined
  }
  const rows = await databasePool().query<OrganizationRow[]>(
    "SELECT id, name, organization_number AS organizationNumber, logo_data_url AS logoDataUrl, locked FROM organizations WHERE id = ?",
    [id],
  )
  return rows[0] ? asOrganization(rows[0]) : undefined
}

export const setOrganizationLocked = async (id: string, locked: boolean) => {
  await databasePool().query("UPDATE organizations SET locked = ? WHERE id = ?", [locked, id])
  const rows = await databasePool().query<OrganizationRow[]>(
    "SELECT id, name, organization_number AS organizationNumber, logo_data_url AS logoDataUrl, locked FROM organizations WHERE id = ?",
    [id],
  )
  return rows[0] ? asOrganization(rows[0]) : undefined
}

export const deleteOrganization = async (id: string) => {
  const result = await databasePool().query<{ affectedRows: number }>("DELETE FROM organizations WHERE id = ?", [id])
  return result.affectedRows > 0
}
