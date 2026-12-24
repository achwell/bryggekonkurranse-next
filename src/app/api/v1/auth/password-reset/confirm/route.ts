import type { NextRequest } from "next/server"

import { zPasswordResetConfirmation } from "@/api/generated/zod.gen"
import { confirmPasswordReset } from "@/server/passwordResetDatabase"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"
const noStore = { "Cache-Control": "no-store" }

export async function POST(request: NextRequest) {
  let body: unknown
  try { body = await request.json() } catch { return new Response(null, { status: 400, headers: noStore }) }
  const parsed = zPasswordResetConfirmation.safeParse(body)
  if (!parsed.success) return new Response(null, { status: 400, headers: noStore })
  try {
    const result = await confirmPasswordReset(parsed.data.token, parsed.data.password)
    return new Response(null, { status: result === "updated" ? 204 : 400, headers: noStore })
  } catch (error) {
    console.error("Next.js password reset confirmation failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
