import "server-only"

import type { JudgeQualification, OrganizationRole, Profile, ProfileFields, ProfileFieldsRequest, Role } from "@/api/generated/types.gen"

import { databasePool, isSessionAccountAuthorized } from "@/server/authDatabase"
import { effectiveJudgeQualifications } from "@/server/judgeQualificationOrder"
import { isDemoOrganization } from "@/server/demoTenantBoundary"

const qualifications = new Set<JudgeQualification>(["NORBRYGG", "BJCP", "SHBF", "OTHER", "NOT_CERTIFIED"])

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
  profile_picture_source: "CUSTOM" | "NONE"
  locked: number | boolean
  profilePictureRevision: string | null
}

type MembershipRow = {
  id: string
  name: string
  organizationNumber: string
  logoDataUrl: string | null
  role: OrganizationRole | null
}

type OrganizationRow = Omit<MembershipRow, "role">

const first = <T>(rows: T[]) => rows[0]
const enabled = (value: boolean | number) => value === true || value === 1

const profileFields = (row: UserRow): ProfileFields => ({
  first_name: row.first_name,
  middle_name: row.middle_name,
  last_name: row.last_name,
  address: row.address,
  zip: row.zip,
  city: row.city,
  phone: row.phone,
  email: row.email,
  brewery_name: row.brewery_name,
  judge_qualifications: [],
})

const isComplete = (profile: ProfileFields) => {
  const required = [profile.first_name, profile.last_name, profile.address, profile.zip, profile.city, profile.phone, profile.email]
  return required.every((value) => typeof value === "string" && value.trim().length > 0) &&
    (profile.first_name?.length ?? 0) <= 100 && (profile.middle_name?.length ?? 0) <= 100 &&
    (profile.last_name?.length ?? 0) <= 100 && (profile.address?.length ?? 0) <= 255 &&
    /^[0-9]{4}$/u.test(profile.zip ?? "") && (profile.city?.length ?? 0) <= 100 &&
    /^\+[1-9](?: ?[0-9]){8,14}$/u.test(profile.phone ?? "") &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(profile.email ?? "") && (profile.email?.length ?? 0) <= 254
}

export const getCurrentProfile = async (userId: string): Promise<Profile | undefined> => {
  if (!await isSessionAccountAuthorized(userId)) return undefined
  const pool = databasePool()
  const rows = await pool.query<UserRow[]>(
    `SELECT u.id, u.display_name AS displayName, u.first_name, u.middle_name, u.last_name,
       u.address, u.zip, u.city, u.phone, u.email, u.brewery_name, u.profile_picture_source,
       u.locked, pp.revision AS profilePictureRevision
     FROM app_users u LEFT JOIN profile_pictures pp ON pp.user_id = u.id WHERE u.id = ? LIMIT 1`,
    [userId],
  )
  const user = first(rows)
  if (!user || enabled(user.locked)) return undefined

  const roleRows = await pool.query<Array<{ role: Role }>>(
    "SELECT role FROM user_roles WHERE user_id = ? ORDER BY role",
    [userId],
  )
  const memberships = await pool.query<MembershipRow[]>(
    `SELECT o.id, o.name, o.organization_number AS organizationNumber, o.logo_data_url AS logoDataUrl, om.role
     FROM organization_memberships om JOIN organizations o ON o.id = om.organization_id
     WHERE om.user_id = ? AND (o.locked = FALSE OR EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = om.user_id AND ur.role = 'MASTER'))
     ORDER BY o.name, om.role`,
    [userId],
  )
  const rolesByOrganization = new Map<string, OrganizationRole[]>()
  const organizationsById = new Map<string, OrganizationRow>()
  for (const membership of memberships) {
    organizationsById.set(membership.id, {
      id: membership.id,
      name: membership.name,
      organizationNumber: membership.organizationNumber,
      logoDataUrl: membership.logoDataUrl,
    })
    if (membership.role) rolesByOrganization.set(membership.id, [...(rolesByOrganization.get(membership.id) ?? []), membership.role])
  }

  const roles = roleRows.map(({ role }) => role)
  const master = roles.includes("MASTER")
  const hasNonDemoMembership = [...organizationsById.keys()].some((id) => !isDemoOrganization(id))
  if (hasNonDemoMembership) {
    for (const id of organizationsById.keys()) {
      if (isDemoOrganization(id)) organizationsById.delete(id)
    }
  }
  if (master) {
    const allOrganizations = await pool.query<OrganizationRow[]>(
      "SELECT id, name, organization_number AS organizationNumber, logo_data_url AS logoDataUrl FROM organizations ORDER BY name",
    )
    for (const organization of allOrganizations) {
      const alreadyMapped = [...organizationsById.keys()].some((id) => id.toLowerCase() === organization.id.toLowerCase())
      if (!alreadyMapped && !(hasNonDemoMembership && isDemoOrganization(organization.id))) {
        organizationsById.set(organization.id, organization)
      }
    }
  }

  // Spring derives judge status from all memberships. Locked organizations are
  // hidden from non-master profiles, but their judge role still determines
  // whether the user's qualifications are part of the profile.
  const judgeMemberships = await pool.query<Array<{ found: number | boolean }>>(
    "SELECT EXISTS(SELECT 1 FROM organization_memberships WHERE user_id = ? AND role = 'JUDGE') AS found",
    [userId],
  )
  const isJudge = enabled(judgeMemberships[0]?.found ?? false)
  let judgeQualifications: JudgeQualification[] = []
  if (isJudge) {
    const qualificationRows = await pool.query<Array<{ qualification: JudgeQualification }>>(
      "SELECT qualification FROM user_judge_qualifications WHERE user_id = ? ORDER BY qualification",
      [userId],
    )
    judgeQualifications = effectiveJudgeQualifications(qualificationRows.map(({ qualification }) => qualification))
  }

  const pictureSource = user.profile_picture_source === "CUSTOM" && user.profilePictureRevision ? "CUSTOM" : "NONE"
  const profile = profileFields(user)
  profile.judge_qualifications = judgeQualifications
  const name = [profile.first_name, profile.middle_name, profile.last_name].filter(Boolean).join(" ").trim()
  return {
    organizations: [...organizationsById.values()].sort((left, right) => left.name < right.name ? -1 : left.name > right.name ? 1 : 0).map((organization) => ({
      ...organization,
      roles: [...new Set(rolesByOrganization.get(organization.id) ?? [])],
    })),
    id: user.id,
    name: name || user.displayName,
    roles,
    profileComplete: isComplete(profile),
    profile,
    pictureUrl: pictureSource === "CUSTOM" ? `/api/v1/auth/me/picture?v=${encodeURIComponent(user.profilePictureRevision!)}` : null,
    pictureSource,
    customPictureAvailable: user.profilePictureRevision !== null,
    judgeQualifications,
  }
}

const normalizeFields = (body: ProfileFieldsRequest) => ({
  first_name: body.first_name?.trim() ?? "",
  middle_name: body.middle_name?.trim() || null,
  last_name: body.last_name?.trim() ?? "",
  address: body.address?.trim() ?? "",
  zip: body.zip?.trim() ?? "",
  city: body.city?.trim() ?? "",
  phone: body.phone?.trim() ?? "",
  email: body.email?.trim().toLowerCase() ?? "",
  brewery_name: body.brewery_name?.trim() || null,
})

export const updateCurrentProfile = async (userId: string, body: ProfileFieldsRequest) => {
  if (!await isSessionAccountAuthorized(userId)) return 401
  const fields = normalizeFields(body)
  if (
    !fields.first_name || fields.first_name.length > 100 || (fields.middle_name?.length ?? 0) > 100 ||
    !fields.last_name || fields.last_name.length > 100 || !fields.address || fields.address.length > 255 ||
    !/^[0-9]{4}$/u.test(fields.zip) || !fields.city || fields.city.length > 100 ||
    !/^\+[1-9](?: ?[0-9]){8,14}$/u.test(fields.phone) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(fields.email) || fields.email.length > 254 ||
    (fields.brewery_name?.length ?? 0) > 160
  ) return 400

  const submittedQualifications = body.judge_qualifications ?? []
  if (submittedQualifications.some((value) => !qualifications.has(value))) return 400

  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const lockedRows = await connection.query<Array<{ id: string; email: string | null }>>(
      "SELECT id, email FROM app_users WHERE id = ? AND locked = FALSE FOR UPDATE",
      [userId],
    )
    const current = first(lockedRows)
    if (!current) {
      await connection.rollback()
      return 401
    }
    const duplicate = await connection.query<Array<{ id: string }>>(
      "SELECT id FROM app_users WHERE LOWER(email) = ? AND id <> ? LIMIT 1",
      [fields.email, userId],
    )
    if (duplicate.length > 0) {
      await connection.rollback()
      return 409
    }

    const judges = await connection.query<Array<{ role: OrganizationRole }>>(
      "SELECT role FROM organization_memberships WHERE user_id = ? AND role = 'JUDGE' LIMIT 1",
      [userId],
    )
    if (judges.length > 0) {
      if (
        (submittedQualifications.length > 0 && new Set(submittedQualifications).size !== submittedQualifications.length) ||
        (submittedQualifications.includes("NOT_CERTIFIED") && submittedQualifications.length > 1)
      ) {
        await connection.rollback()
        return 400
      }
      if (submittedQualifications.length > 0) {
        await connection.query("DELETE FROM user_judge_qualifications WHERE user_id = ?", [userId])
        for (const qualification of submittedQualifications) {
          await connection.query("INSERT INTO user_judge_qualifications (user_id, qualification) VALUES (?, ?)", [userId, qualification])
        }
      }
    }

    const displayName = [fields.first_name, fields.middle_name, fields.last_name].filter(Boolean).join(" ").slice(0, 255)
    await connection.query(
      `UPDATE app_users SET display_name = ?, first_name = ?, middle_name = ?, last_name = ?, address = ?, zip = ?,
         city = ?, phone = ?, email = ?, brewery_name = ? WHERE id = ?`,
      [displayName, fields.first_name, fields.middle_name, fields.last_name, fields.address, fields.zip, fields.city, fields.phone, fields.email, fields.brewery_name, userId],
    )
    if (current.email?.trim().toLowerCase() !== fields.email) {
      await connection.query("UPDATE local_accounts SET reset_token_hash = NULL, reset_requested_at = NULL, reset_email = NULL WHERE user_id = ?", [userId])
    }
    await connection.commit()
    return 204
  } catch (error) {
    await connection.rollback()
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY") return 409
    throw error
  } finally {
    connection.release()
  }
}
