import type { NextRequest } from "next/server"
import {
  backendSessionFromSetCookies,
  getBackendSessionId,
  getAuthenticatedUserId,
  isSecureRequest,
  sessionCookieHeader,
} from "@/server/backendSession"

export const dynamic = "force-dynamic"

type RouteContext = {
  params: Promise<{ path: string[] }>
}

const getBackendUrl = () => {
  const configuredUrl = process.env.BACKEND_URL ?? "http://127.0.0.1:8080"
  return new URL(configuredUrl)
}

const forwardRequest = async (request: NextRequest, context: RouteContext) => {
  const { path } = await context.params
  const backendUrl = getBackendUrl()
  backendUrl.pathname = `/api/${path.map(encodeURIComponent).join("/")}`
  backendUrl.search = request.nextUrl.search

  const headers = new Headers(request.headers)
  headers.delete("host")
  headers.delete("connection")
  headers.delete("content-length")
  headers.delete("accept-encoding")
  headers.delete("cookie")
  const sessionId = getBackendSessionId(request)
  if (sessionId) headers.set("Cookie", `JSESSIONID=${encodeURIComponent(sessionId)}`)

  const hasBody = !["GET", "HEAD"].includes(request.method)
  const backendResponse = await fetch(backendUrl, {
    method: request.method,
    headers,
    body: hasBody ? await request.arrayBuffer() : undefined,
    cache: "no-store",
    redirect: "manual",
  })

  const responseHeaders = new Headers(backendResponse.headers)
  responseHeaders.delete("connection")
  responseHeaders.delete("content-encoding")
  responseHeaders.delete("content-length")
  responseHeaders.delete("set-cookie")
  const setCookies = backendResponse.headers.getSetCookie()
  const rotatedSession = backendSessionFromSetCookies(setCookies)
  for (const cookie of setCookies) {
    if (!/^JSESSIONID=/iu.test(cookie)) responseHeaders.append("set-cookie", cookie)
  }
  if (rotatedSession) responseHeaders.append("set-cookie", sessionCookieHeader(rotatedSession, isSecureRequest(request), getAuthenticatedUserId(request)))

  return new Response(backendResponse.body, {
    status: backendResponse.status,
    statusText: backendResponse.statusText,
    headers: responseHeaders,
  })
}

export const GET = forwardRequest
export const HEAD = forwardRequest
export const POST = forwardRequest
export const PUT = forwardRequest
export const PATCH = forwardRequest
export const DELETE = forwardRequest
export const OPTIONS = forwardRequest
