import "server-only"

import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto"
import { performance } from "node:perf_hooks"
import type { NextRequest } from "next/server"
import { isSessionAccountAuthorized } from "@/server/authDatabase"
import { observeAuthorizationSeconds } from "@/server/metrics"

export const backendSessionCookie = "brygge_session"

const getKey = () => {
  const configured = process.env.SESSION_ENCRYPTION_KEY
  if (configured) {
    if (!/^[\da-f]{64}$/iu.test(configured)) throw new Error("SESSION_ENCRYPTION_KEY must be 32 bytes encoded as 64 hexadecimal characters")
    return Buffer.from(configured, "hex")
  }
  if (process.env.NODE_ENV === "production") throw new Error("SESSION_ENCRYPTION_KEY must be configured in production")
  return createHash("sha256").update("local-development-session-key-change-before-deploy").digest()
}

type SessionPayload = { userId: string; credentialStamp: string }

const sealSession = (userId: string, credentialStamp: string) => {
  const nonce = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", getKey(), nonce)
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify({ userId, credentialStamp }), "utf8"), cipher.final()])
  return Buffer.concat([nonce, cipher.getAuthTag(), ciphertext]).toString("base64url")
}

const openSession = (value: string | undefined): SessionPayload | undefined => {
  if (!value) return undefined
  try {
    const payload = Buffer.from(value, "base64url")
    if (payload.length < 29) return undefined
    const decipher = createDecipheriv("aes-256-gcm", getKey(), payload.subarray(0, 12))
    decipher.setAuthTag(payload.subarray(12, 28))
    const parsed: unknown = JSON.parse(Buffer.concat([decipher.update(payload.subarray(28)), decipher.final()]).toString("utf8"))
    if (!parsed || typeof parsed !== "object") return undefined
    const session = parsed as Partial<SessionPayload>
    return typeof session.userId === "string" && session.userId.length > 0 &&
      typeof session.credentialStamp === "string" && /^[\da-f]{64}$/iu.test(session.credentialStamp)
      ? { userId: session.userId, credentialStamp: session.credentialStamp }
      : undefined
  } catch {
    return undefined
  }
}

export const getAuthenticatedUserId = async (request: NextRequest) => {
  const startedAt = performance.now()
  let result: "granted" | "denied" | "expired" | "error" = "denied"
  try {
    const session = openSession(request.cookies.get(backendSessionCookie)?.value)
    if (!session) return undefined
    if (!await isSessionAccountAuthorized(session.userId, session.credentialStamp)) {
      result = "expired"
      return undefined
    }
    result = "granted"
    return session.userId
  } catch (error) {
    result = "error"
    throw error
  } finally {
    observeAuthorizationSeconds(result, (performance.now() - startedAt) / 1000)
  }
}

export const nextSessionCookieHeader = (userId: string, credentialStamp: string, secure: boolean) => {
  const attributes = [
    `${backendSessionCookie}=${sealSession(userId, credentialStamp)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
  ]
  if (secure) attributes.push("Secure")
  return attributes.join("; ")
}

export const clearSessionCookieHeader = (secure: boolean) => {
  const attributes = [`${backendSessionCookie}=`, "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=0"]
  if (secure) attributes.push("Secure")
  return attributes.join("; ")
}

export const isSecureRequest = (request: NextRequest) => request.nextUrl.protocol === "https:" || process.env.NODE_ENV === "production"
