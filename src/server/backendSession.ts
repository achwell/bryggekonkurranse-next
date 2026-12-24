import "server-only"

import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto"
import type { NextRequest } from "next/server"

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

type SessionPayload = { sessionId?: string; userId?: string }

export const sealBackendSession = (sessionId?: string, userId?: string) => {
  const nonce = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", getKey(), nonce)
  const value: SessionPayload = { ...(sessionId ? { sessionId } : {}), ...(userId ? { userId } : {}) }
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()])
  return Buffer.concat([nonce, cipher.getAuthTag(), ciphertext]).toString("base64url")
}

export const openBackendSession = (value: string | undefined): SessionPayload | undefined => {
  if (!value) return undefined
  try {
    const payload = Buffer.from(value, "base64url")
    if (payload.length < 29) return undefined
    const decipher = createDecipheriv("aes-256-gcm", getKey(), payload.subarray(0, 12))
    decipher.setAuthTag(payload.subarray(12, 28))
    const plaintext = Buffer.concat([decipher.update(payload.subarray(28)), decipher.final()]).toString("utf8")
    // Accept cookies created before the payload included the Next-authenticated user ID.
    if (/^[\da-f]{32}$/iu.test(plaintext)) return { sessionId: plaintext }
    const parsed: unknown = JSON.parse(plaintext)
    if (!parsed || typeof parsed !== "object") return undefined
    const session = parsed as Partial<SessionPayload>
    const validSessionId = typeof session.sessionId === "string" && /^[\da-f]{32}$/iu.test(session.sessionId)
    const nextOwnedSession = session.sessionId === undefined && typeof session.userId === "string"
    return (validSessionId || nextOwnedSession)
      ? { ...(typeof session.sessionId === "string" ? { sessionId: session.sessionId } : {}), ...(typeof session.userId === "string" ? { userId: session.userId } : {}) }
      : undefined
  } catch {
    return undefined
  }
}

export const getBackendSessionId = (request: NextRequest) => {
  const sealed = openBackendSession(request.cookies.get(backendSessionCookie)?.value)
  if (sealed) return sealed.sessionId

  // Keep existing browser sessions valid while clients transition to the Next-owned cookie.
  return request.cookies.get("JSESSIONID")?.value
}

export const getAuthenticatedUserId = (request: NextRequest) =>
  openBackendSession(request.cookies.get(backendSessionCookie)?.value)?.userId

export const getBackendSessionIdFromCookies = (cookieHeader: string | null) => {
  const cookies = new Map(
    (cookieHeader ?? "")
      .split(";")
      .map((part) => part.trim().split(/=(.*)/u, 2))
      .filter(([name, value]) => name && value !== undefined)
      .map(([name, value]) => [name, decodeURIComponent(value)]),
  )
  const sealed = openBackendSession(cookies.get(backendSessionCookie))
  return sealed ? sealed.sessionId : cookies.get("JSESSIONID")
}

export const sessionCookieHeader = (sessionId: string, secure: boolean, userId?: string) => {
  const attributes = [
    `${backendSessionCookie}=${sealBackendSession(sessionId, userId)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
  ]
  if (secure) attributes.push("Secure")
  return attributes.join("; ")
}

export const nextSessionCookieHeader = (userId: string, secure: boolean) => {
  const attributes = [
    `${backendSessionCookie}=${sealBackendSession(undefined, userId)}`,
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

export const backendSessionFromSetCookies = (setCookies: string[]) => {
  for (const cookie of setCookies) {
    const match = /^JSESSIONID=([^;]+)/iu.exec(cookie)
    if (match) return decodeURIComponent(match[1])
  }
  return undefined
}

export const makeBackendSessionCookieHeader = (request: NextRequest) => {
  const sessionId = getBackendSessionId(request)
  return sessionId ? `JSESSIONID=${encodeURIComponent(sessionId)}` : undefined
}
