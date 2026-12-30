import "server-only"

import mariadb, { type Pool } from "mariadb"
import { createHash, pbkdf2, randomBytes, timingSafeEqual, randomUUID } from "node:crypto"
import { performance } from "node:perf_hooks"
import { promisify } from "node:util"

import type { JudgeQualification } from "@/api/generated/types.gen"
import { incrementMetric, observePasswordHashSeconds } from "@/server/metrics"

const derivePbkdf2 = promisify(pbkdf2)
const iterations = 310_000
const keyLength = 32
const digest = "sha256"
const springPbkdf2EncoderId = "{pbkdf2@SpringSecurity_v5_8}"

type AccountCredentials = {
  userId: string
  passwordHash: string
  userLocked: number | boolean
  isMaster: number | boolean
  hasMembership: number | boolean
  hasUnlockedMembership: number | boolean
}

let pool: Pool | undefined

const isTrue = (value: number | boolean | string) => value === true || value === 1 || value === "1"

export const databasePool = () => {
  if (pool) return pool
  const configuredUrl = process.env.DB_URL ?? process.env.DATABASE_URL
  if (!configuredUrl) throw new Error("DB_URL or DATABASE_URL must be configured for Next.js authentication")

  const normalizedUrl = configuredUrl.replace(/^jdbc:/u, "")
  const databaseUrl = new URL(normalizedUrl)
  pool = mariadb.createPool({
    host: databaseUrl.hostname,
    port: Number(databaseUrl.port || 3306),
    database: decodeURIComponent(databaseUrl.pathname.slice(1)),
    user: process.env.DB_USER ?? decodeURIComponent(databaseUrl.username),
    password: process.env.DB_PASSWORD ?? decodeURIComponent(databaseUrl.password),
    connectionLimit: 5,
    acquireTimeout: 5000,
    multipleStatements: false,
  })
  return pool
}

export const isSessionAccountAuthorized = async (userId: string, credentialStamp?: string) => {
  const rows = await databasePool().query<Array<{
    locked: number | boolean
    master: number | boolean
    hasMembership: number | boolean
    hasUnlockedMembership: number | boolean
    passwordHash: string
  }>>(
    `SELECT u.locked, la.password_hash AS passwordHash,
       EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND r.role='MASTER') AS master,
       EXISTS(SELECT 1 FROM organization_memberships m WHERE m.user_id=u.id) AS hasMembership,
       EXISTS(SELECT 1 FROM organization_memberships m JOIN organizations o ON o.id=m.organization_id
              WHERE m.user_id=u.id AND o.locked=FALSE) AS hasUnlockedMembership
     FROM app_users u JOIN local_accounts la ON la.user_id=u.id WHERE u.id=? LIMIT 1`, [userId],
  )
  const actor = rows[0]
  const truthy = (value: number | boolean) => value === true || value === 1
  const currentCredentialStamp = actor
    ? createHash("sha256").update(actor.passwordHash, "utf8").digest("hex")
    : undefined
  return !!actor && !truthy(actor.locked) && (!credentialStamp || credentialStamp === currentCredentialStamp) &&
    (truthy(actor.master) || !truthy(actor.hasMembership) || truthy(actor.hasUnlockedMembership))
}

const lookupCredentials = async (normalizedEmail: string) => {
  const rows = await databasePool().query<AccountCredentials[]>(
    `SELECT
       u.id AS userId,
       la.password_hash AS passwordHash,
       u.locked AS userLocked,
       EXISTS(SELECT 1 FROM user_roles ur WHERE ur.user_id = u.id AND ur.role = 'MASTER') AS isMaster,
       EXISTS(SELECT 1 FROM organization_memberships om WHERE om.user_id = u.id) AS hasMembership,
       EXISTS(SELECT 1 FROM organization_memberships om JOIN organizations o ON o.id = om.organization_id WHERE om.user_id = u.id AND o.locked = FALSE) AS hasUnlockedMembership
     FROM app_users u
     JOIN local_accounts la ON la.user_id = u.id
     WHERE LOWER(u.email) = ?
     LIMIT 1`,
    [normalizedEmail],
  )
  return rows[0]
}

const passwordMatches = async (password: string, stored: string) => {
  // Spring's delegating encoder prefixes the same v5_8 PBKDF2 hex payload
  // that older accounts store without a prefix.
  const encoded = stored.startsWith(springPbkdf2EncoderId) ? stored.slice(springPbkdf2EncoderId.length) : stored
  if (!/^[\da-f]{96}$/iu.test(encoded)) return false
  const decoded = Buffer.from(encoded, "hex")
  if (decoded.length !== 48) return false
  const salt = decoded.subarray(0, 16)
  const expected = decoded.subarray(16)
  const actual = await derivePbkdf2(password, salt, iterations, keyLength, digest)
  return timingSafeEqual(expected, actual)
}

export const encodePassword = async (password: string) => {
  const startedAt = performance.now()
  try {
    const salt = randomBytes(16)
    const derived = await derivePbkdf2(password, salt, iterations, keyLength, digest)
    return `${springPbkdf2EncoderId}${Buffer.concat([salt, derived]).toString("hex")}`
  } finally {
    observePasswordHashSeconds("encode", (performance.now() - startedAt) / 1000)
  }
}

export const authenticateLocalAccount = async (email: string, password: string) => {
  const account = await lookupCredentials(email.trim().toLowerCase())
  if (!account) return undefined

  const matchStartedAt = performance.now()
  let passwordMatchesAccount: boolean
  try {
    passwordMatchesAccount = await passwordMatches(password, account.passwordHash)
  } finally {
    observePasswordHashSeconds("matches", (performance.now() - matchStartedAt) / 1000)
  }
  if (!passwordMatchesAccount) return undefined

  const disabled =
    isTrue(account.userLocked) ||
    (!isTrue(account.isMaster) && isTrue(account.hasMembership) && !isTrue(account.hasUnlockedMembership))
  if (disabled) return undefined

  let passwordHash = account.passwordHash
  if (!passwordHash.startsWith(springPbkdf2EncoderId)) {
    const upgradedHash = await encodePassword(password)
    const connection = await databasePool().getConnection()
    try {
      await connection.beginTransaction()
      const currentRows = await connection.query<Array<{ passwordHash: string }>>(
        "SELECT password_hash AS passwordHash FROM local_accounts WHERE user_id=? LIMIT 1 FOR UPDATE",
        [account.userId],
      )
      if (currentRows[0]?.passwordHash !== passwordHash) {
        await connection.rollback()
        return undefined
      }
      await connection.query("UPDATE local_accounts SET password_hash=? WHERE user_id=?", [upgradedHash, account.userId])
      await connection.commit()
      passwordHash = upgradedHash
      incrementMetric("app_security_password_hash_upgrades_total", { to: "pbkdf2_v5_8" })
    } catch (error) {
      await connection.rollback()
      throw error
    } finally {
      connection.release()
    }
  }

  return {
    userId: account.userId,
    credentialStamp: createHash("sha256").update(passwordHash, "utf8").digest("hex"),
  }
}

export type NewAccountProfile = {
  first_name: string
  middle_name: string | null
  last_name: string
  address: string
  zip: string
  city: string
  phone: string
  email: string
  brewery_name: string | null
  judge_qualifications?: JudgeQualification[]
}

export const createLocalAccount = async (
  profile: NewAccountProfile,
  password: string,
  organizationId?: string,
): Promise<"created" | "email-conflict" | "invalid-qualifications"> => {
  const qualifications = profile.judge_qualifications ?? []
  const uniqueQualifications = new Set(qualifications)
  if (
    qualifications.length > 5 || uniqueQualifications.size !== qualifications.length ||
    (uniqueQualifications.has("NOT_CERTIFIED") && uniqueQualifications.size > 1)
  ) return "invalid-qualifications"
  const passwordHash = await encodePassword(password)
  const userId = randomUUID()
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const existing = await connection.query<Array<{ id: string }>>(
      "SELECT id FROM app_users WHERE LOWER(email) = ? LIMIT 1 FOR UPDATE",
      [profile.email],
    )
    if (existing.length > 0) {
      await connection.rollback()
      return "email-conflict"
    }
    const firstUser = await connection.query<Array<{ first_user_created: number | boolean }>>(
      "SELECT first_user_created FROM registration_state WHERE id = '00000000-0000-0000-0000-000000000001' FOR UPDATE",
    )
    const isFirstUser = firstUser.length > 0 && !isTrue(firstUser[0].first_user_created)
    if (isFirstUser) {
      await connection.query(
        "UPDATE registration_state SET first_user_created = TRUE WHERE id = '00000000-0000-0000-0000-000000000001'",
      )
    }
    const displayName = [profile.first_name, profile.middle_name, profile.last_name].filter(Boolean).join(" ").slice(0, 255)
    await connection.query(
      `INSERT INTO app_users (id, display_name, first_name, middle_name, last_name, address, zip, city, phone, email, brewery_name)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, displayName, profile.first_name, profile.middle_name, profile.last_name, profile.address, profile.zip, profile.city, profile.phone, profile.email, profile.brewery_name],
    )
    await connection.query("INSERT INTO local_accounts (user_id, password_hash) VALUES (?, ?)", [userId, passwordHash])
    await connection.query("INSERT INTO user_roles (user_id, role) VALUES (?, 'BREWER')", [userId])
    if (isFirstUser) await connection.query("INSERT INTO user_roles (user_id, role) VALUES (?, 'MASTER')", [userId])
    if (organizationId) {
      await connection.query(
        "INSERT INTO organization_memberships (id, organization_id, user_id, role) VALUES (?, ?, ?, NULL)",
        [randomUUID(), organizationId, userId],
      )
    }
    for (const qualification of qualifications) {
      await connection.query(
        "INSERT INTO user_judge_qualifications (user_id, qualification) VALUES (?, ?)",
        [userId, qualification],
      )
    }
    await connection.commit()
    return "created"
  } catch (error) {
    await connection.rollback()
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY") return "email-conflict"
    throw error
  } finally {
    connection.release()
  }
}

export type NewOrganization = { name: string; organizationNumber: string; logoDataUrl: string | null }

export const createOrganizationWithAdmin = async (
  profile: NewAccountProfile,
  password: string,
  organization: NewOrganization,
): Promise<"created" | "conflict" | "invalid-qualifications"> => {
  const qualifications = profile.judge_qualifications ?? []
  const uniqueQualifications = new Set(qualifications)
  if (qualifications.length > 5 || uniqueQualifications.size !== qualifications.length ||
    uniqueQualifications.has("NOT_CERTIFIED") && uniqueQualifications.size > 1) return "invalid-qualifications"
  const salt = randomBytes(16)
  const derived = await derivePbkdf2(password, salt, iterations, keyLength, digest)
  const passwordHash = Buffer.concat([salt, derived]).toString("hex")
  const userId = randomUUID()
  const organizationId = randomUUID()
  const membershipId = randomUUID()
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const existingEmail = await connection.query<Array<{ id: string }>>(
      "SELECT id FROM app_users WHERE LOWER(email) = ? LIMIT 1 FOR UPDATE",
      [profile.email],
    )
    if (existingEmail.length > 0) {
      await connection.rollback()
      return "conflict"
    }
    const existingOrganization = await connection.query<Array<{ id: string }>>(
      "SELECT id FROM organizations WHERE name = ? OR organization_number = ? LIMIT 1 FOR UPDATE",
      [organization.name, organization.organizationNumber],
    )
    if (existingOrganization.length > 0) {
      await connection.rollback()
      return "conflict"
    }
    const firstUser = await connection.query<Array<{ first_user_created: number | boolean }>>(
      "SELECT first_user_created FROM registration_state WHERE id = '00000000-0000-0000-0000-000000000001' FOR UPDATE",
    )
    const isFirstUser = firstUser.length > 0 && !isTrue(firstUser[0].first_user_created)
    if (isFirstUser) {
      await connection.query(
        "UPDATE registration_state SET first_user_created = TRUE WHERE id = '00000000-0000-0000-0000-000000000001'",
      )
    }
    const displayName = [profile.first_name, profile.middle_name, profile.last_name].filter(Boolean).join(" ").slice(0, 255)
    await connection.query(
      `INSERT INTO app_users (id, display_name, first_name, middle_name, last_name, address, zip, city, phone, email, brewery_name)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, displayName, profile.first_name, profile.middle_name, profile.last_name, profile.address, profile.zip, profile.city, profile.phone, profile.email, profile.brewery_name],
    )
    await connection.query("INSERT INTO local_accounts (user_id, password_hash) VALUES (?, ?)", [userId, passwordHash])
    await connection.query("INSERT INTO user_roles (user_id, role) VALUES (?, 'BREWER')", [userId])
    if (isFirstUser) await connection.query("INSERT INTO user_roles (user_id, role) VALUES (?, 'MASTER')", [userId])
    for (const qualification of qualifications) {
      await connection.query(
        "INSERT INTO user_judge_qualifications (user_id, qualification) VALUES (?, ?)",
        [userId, qualification],
      )
    }
    await connection.query(
      "INSERT INTO organizations (id, name, organization_number, logo_data_url) VALUES (?, ?, ?, ?)",
      [organizationId, organization.name, organization.organizationNumber, organization.logoDataUrl],
    )
    await connection.query(
      "INSERT INTO organization_memberships (id, organization_id, user_id, role) VALUES (?, ?, ?, 'ADMIN')",
      [membershipId, organizationId, userId],
    )
    await connection.commit()
    return "created"
  } catch (error) {
    await connection.rollback()
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY") return "conflict"
    throw error
  } finally {
    connection.release()
  }
}
