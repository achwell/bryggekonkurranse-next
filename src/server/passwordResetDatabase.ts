import "server-only"

import { createHash, randomBytes } from "node:crypto"
import nodemailer from "nodemailer"

import norwegianCatalog from "@/i18n/catalog.nb.json"
import englishCatalog from "@/i18n/catalog.en.json"
import { databasePool, encodePassword } from "@/server/authDatabase"
import { incrementMetric } from "@/server/metrics"

const resetLifetimeMs = 30 * 60 * 1000
const requestCooldownMs = 2 * 60 * 1000

const resetMailer = () => {
  const publicUrl = (process.env.PUBLIC_APP_URL ?? "").trim().replace(/\/+$/u, "")
  let url: URL
  try { url = new URL(publicUrl) } catch { return undefined }
  if (!url.hostname || url.username || url.password || url.search || url.hash ||
    (url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname)))) return undefined

  const from = process.env.PASSWORD_RESET_FROM?.trim()
  if (!from) return undefined
  const host = process.env.MAIL_HOST ?? "localhost"
  const port = Number(process.env.MAIL_PORT ?? 1025)
  if (!host || !Number.isInteger(port) || port < 1 || port > 65535) return undefined
  const username = process.env.MAIL_USERNAME
  const password = process.env.MAIL_PASSWORD
  return {
    appUrl: publicUrl,
    from,
    transporter: nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      ...(username ? { auth: { user: username, pass: password ?? "" } } : {}),
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 5000,
    }),
  }
}

export const isPasswordResetConfigured = () => resetMailer() !== undefined

export const requestPasswordReset = async (address: string, language: "nb" | "en") => {
  const mailer = resetMailer()
  if (!mailer) return "unavailable" as const
  const email = address.trim().toLowerCase()
  const connection = await databasePool().getConnection()
  let recipient: string | undefined
  let token: string | undefined
  try {
    await connection.beginTransaction()
    const rows = await connection.query<Array<{
      userId: string; email: string; resetRequestedAt: Date | string | null
    }>>(
      `SELECT u.id AS userId, u.email, la.reset_requested_at AS resetRequestedAt
       FROM app_users u JOIN local_accounts la ON la.user_id=u.id
       WHERE LOWER(u.email)=? LIMIT 1 FOR UPDATE`, [email],
    )
    const account = rows[0]
    if (account && account.email.toLowerCase() === email) {
      const requestedAt = account.resetRequestedAt ? new Date(account.resetRequestedAt).getTime() : 0
      if (!requestedAt || requestedAt + requestCooldownMs <= Date.now()) {
        token = randomBytes(32).toString("base64url")
        await connection.query(
          "UPDATE local_accounts SET reset_token_hash=?, reset_requested_at=CURRENT_TIMESTAMP(6), reset_email=? WHERE user_id=?",
          [createHash("sha256").update(token).digest("hex"), email, account.userId],
        )
        recipient = email
      }
    }
    await connection.commit()
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }

  if (recipient && token) {
    const catalog = language === "en" ? englishCatalog : norwegianCatalog
    const resetLink = `${mailer.appUrl}/tilbakestill-passord#token=${token}`
    const resetMessages = (catalog as unknown as {
      backend: { passwordReset: { backendPasswordResetEmailBody: string; backendPasswordResetEmailSubject: string } }
    }).backend.passwordReset
    const body = resetMessages.backendPasswordResetEmailBody.replace("{url}", resetLink)
    try {
      await mailer.transporter.sendMail({
        from: mailer.from,
        to: recipient,
        subject: resetMessages.backendPasswordResetEmailSubject,
        text: body,
      })
      incrementMetric("app_email_delivery_total", { operation: "password_reset", outcome: "sent" })
    } catch {
      // Spring treats delivery failures as best-effort after recording the token.
      incrementMetric("app_email_delivery_total", { operation: "password_reset", outcome: "failed" })
    }
  }
  return "accepted" as const
}

export const confirmPasswordReset = async (token: string, password: string) => {
  const tokenHash = createHash("sha256").update(token).digest("hex")
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const rows = await connection.query<Array<{
      userId: string; tokenHash: string | null; resetEmail: string | null; resetRequestedAt: Date | string | null; email: string
    }>>(
      `SELECT la.user_id AS userId, la.reset_token_hash AS tokenHash, la.reset_email AS resetEmail,
       la.reset_requested_at AS resetRequestedAt, u.email FROM local_accounts la JOIN app_users u ON u.id=la.user_id
       WHERE la.reset_token_hash=? LIMIT 1 FOR UPDATE`, [tokenHash],
    )
    const account = rows[0]
    const requestedAt = account?.resetRequestedAt ? new Date(account.resetRequestedAt).getTime() : 0
    if (!account || account.tokenHash !== tokenHash || account.resetEmail !== account.email ||
      !requestedAt || requestedAt + resetLifetimeMs <= Date.now()) {
      await connection.rollback()
      return "invalid" as const
    }
    const passwordHash = await encodePassword(password)
    await connection.query(
      "UPDATE local_accounts SET password_hash=?, reset_token_hash=NULL, reset_requested_at=NULL, reset_email=NULL WHERE user_id=?",
      [passwordHash, account.userId],
    )
    await connection.commit()
    return "updated" as const
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}
