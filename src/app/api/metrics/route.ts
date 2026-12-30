import type { NextRequest } from "next/server"

import { renderPrometheusMetrics } from "@/server/metrics"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export function GET(request: NextRequest) {
  const token = process.env.METRICS_BEARER_TOKEN
  if (!token) return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } })
  if (request.headers.get("authorization") !== `Bearer ${token}`) {
    return new Response(null, { status: 401, headers: { "Cache-Control": "no-store" } })
  }
  return new Response(renderPrometheusMetrics(), {
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "text/plain; version=0.0.4; charset=utf-8",
    },
  })
}
