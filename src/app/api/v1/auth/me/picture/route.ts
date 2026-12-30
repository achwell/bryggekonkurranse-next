import type { NextRequest } from "next/server"

import { getAuthenticatedUserId } from "@/server/backendSession"
import { getSelectedProfilePicture, normalizePicture, uploadProfilePicture } from "@/server/profilePictureDatabase"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const noStore = { "Cache-Control": "no-store" }

export async function GET(request: NextRequest) {
  const userId = await getAuthenticatedUserId(request)
  if (!userId) return new Response(null, { status: 401, headers: noStore })
  try {
    const image = await getSelectedProfilePicture(userId)
    if (image === "unauthorized") return new Response(null, { status: 401, headers: noStore })
    return image
      ? new Response(new Uint8Array(image), { status: 200, headers: { ...noStore, "Content-Type": "image/png" } })
      : new Response(null, { status: 404, headers: noStore })
  } catch (error) {
    console.error("Next.js profile picture lookup failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}

export async function POST(request: NextRequest) {
  const userId = await getAuthenticatedUserId(request)
  if (!userId) return new Response(null, { status: 401, headers: noStore })
  const csrfCookie = request.cookies.get("brygge_csrf")?.value
  const csrfHeader = request.headers.get("x-csrf-token")
  if (!csrfCookie || !csrfHeader || csrfCookie !== csrfHeader) return new Response(null, { status: 403, headers: noStore })

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return new Response(null, { status: 400, headers: noStore })
  }
  const file = form.get("file")
  if (!(file instanceof File)) return new Response(null, { status: 400, headers: noStore })
  const normalized = await normalizePicture(file)
  if (normalized.status === "too-large") return new Response(null, { status: 413, headers: noStore })
  if (normalized.status === "unsupported") return new Response(null, { status: 415, headers: noStore })
  if (normalized.status !== "ok" || !normalized.content) return new Response(null, { status: 400, headers: noStore })

  try {
    const uploaded = await uploadProfilePicture(userId, normalized.content)
    return new Response(null, { status: uploaded ? 204 : 401, headers: noStore })
  } catch (error) {
    console.error("Next.js profile picture upload failed", error)
    return new Response(null, { status: 503, headers: noStore })
  }
}
