import { databasePool } from "@/server/authDatabase"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET() {
  try {
    await databasePool().query("SELECT 1")
    return Response.json({ status: "UP" }, { headers: { "Cache-Control": "no-store" } })
  } catch {
    return Response.json({ status: "DOWN" }, { status: 503, headers: { "Cache-Control": "no-store" } })
  }
}
