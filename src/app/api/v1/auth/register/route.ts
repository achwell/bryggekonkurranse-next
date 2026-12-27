import type { NextRequest } from "next/server"

import type { ProfileFieldsRequest } from "@/api/generated/types.gen"
import { zRegistrationWritable } from "@/api/generated/zod.gen"
import { createLocalAccount, type NewAccountProfile } from "@/server/authDatabase"

export const dynamic = "force-dynamic"

const noStore = { "Cache-Control": "no-store" }

const normalizedProfile = (profile: ProfileFieldsRequest): NewAccountProfile | undefined => {
  const fields: NewAccountProfile = {
    first_name: profile.first_name?.trim() ?? "",
    middle_name: profile.middle_name?.trim() || null,
    last_name: profile.last_name?.trim() ?? "",
    address: profile.address?.trim() ?? "",
    zip: profile.zip?.trim() ?? "",
    city: profile.city?.trim() ?? "",
    phone: profile.phone?.trim() ?? "",
    email: profile.email?.trim().toLowerCase() ?? "",
    brewery_name: profile.brewery_name?.trim() || null,
    judge_qualifications: profile.judge_qualifications ?? [],
  }
  const valid =
    fields.first_name.length > 0 && fields.first_name.length <= 100 && (fields.middle_name?.length ?? 0) <= 100 &&
    fields.last_name.length > 0 && fields.last_name.length <= 100 && fields.address.length > 0 && fields.address.length <= 255 &&
    /^[0-9]{4}$/u.test(fields.zip) && fields.city.length > 0 && fields.city.length <= 100 &&
    /^\+[1-9](?: ?[0-9]){8,14}$/u.test(fields.phone) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(fields.email) &&
    fields.email.length <= 254 && (fields.brewery_name?.length ?? 0) <= 160
  return valid ? fields : undefined
}

export async function POST(request: NextRequest) {
  const csrfCookie = request.cookies.get("brygge_csrf")?.value
  const csrfHeader = request.headers.get("x-csrf-token")
  if (!csrfCookie || !csrfHeader || csrfCookie !== csrfHeader) return new Response(null, { status: 403, headers: noStore })

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return new Response(null, { status: 400, headers: noStore })
  }
  const parsed = zRegistrationWritable.safeParse(body)
  if (!parsed.success) return new Response(null, { status: 400, headers: noStore })
  const profile = normalizedProfile(parsed.data.profile)
  const password = parsed.data.password
  if (!profile || !password.trim() || password.length < 12 || password.length > 128) {
    return new Response(null, { status: 400, headers: noStore })
  }

  try {
    const result = await createLocalAccount(profile, password)
    return new Response(null, {
      status: result === "created" ? 201 : result === "email-conflict" ? 409 : 400,
      headers: noStore,
    })
  } catch (error) {
    console.error("Next.js account registration failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
