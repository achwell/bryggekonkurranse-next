import type { NextRequest } from "next/server"

import { zPasswordResetRequest } from "@/api/generated/zod.gen"
import { requestPasswordReset } from "@/server/passwordResetDatabase"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"
const noStore = { "Cache-Control": "no-store" }

export async function POST(request: NextRequest) {
  let body: unknown
  try { body = await request.json() } catch { return new Response(null, { status: 400, headers: noStore }) }
  const parsed = zPasswordResetRequest.safeParse(body)
  if (!parsed.success) return new Response(null, { status: 400, headers: noStore })
  const requestedLanguage = request.headers.get("accept-language")?.toLowerCase().split(/[,-]/u)[0]
  const language = requestedLanguage === "en" ? "en" : "nb"
  try {
    const result = await requestPasswordReset(parsed.data.email, language)
    if (result === "unavailable") return new Response(null, { status: 503, headers: noStore })
    return new Response(null, { status: 202, headers: noStore })
  } catch (error) {
    console.error("Next.js password reset request failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
