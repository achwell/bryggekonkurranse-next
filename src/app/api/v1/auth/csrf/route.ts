import type { NextRequest } from "next/server"
import { randomBytes } from "node:crypto"

import {
  isSecureRequest,
} from "@/server/backendSession"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  const token = randomBytes(32).toString("base64url")
  const secure = isSecureRequest(request) ? "; Secure" : ""
  const headers = new Headers({ "Cache-Control": "no-store" })
  headers.append("Set-Cookie", `brygge_csrf=${token}; Path=/; HttpOnly; SameSite=Lax${secure}`)
  return Response.json({ token, headerName: "X-CSRF-TOKEN" }, {
    headers,
  })
}
