import "server-only"

type CounterName = "app_email_delivery_total" | "app_security_password_hash_upgrades_total"
type Counter = { labels: Record<string, string>; value: number }
type Observation = { count: number; sum: number }
type MetricsState = {
  counters: Map<string, Counter>
  observations: Map<string, Observation>
  authorizations: Map<string, Observation>
}

const stateKey = "__bryggeMetricsState"
const runtime = globalThis as typeof globalThis & { [stateKey]?: MetricsState }
const state = runtime[stateKey] ??= { counters: new Map(), observations: new Map(), authorizations: new Map() }
state.authorizations ??= new Map()

const labelsText = (labels: Record<string, string>) => Object.entries(labels)
  .sort(([left], [right]) => left.localeCompare(right))
  .map(([name, value]) => {
    const escaped = value.replaceAll("\\", "\\\\").replaceAll('"', '\\"').replaceAll("\n", "\\n")
    return `${name}="${escaped}"`
  })
  .join(",")

export const incrementMetric = (name: CounterName, labels: Record<string, string>) => {
  const key = `${name}{${labelsText(labels)}}`
  const current = state.counters.get(key)
  if (current) current.value += 1
  else state.counters.set(key, { labels, value: 1 })
}

export const observePasswordHashSeconds = (operation: "encode" | "matches", seconds: number) => {
  const current = state.observations.get(operation) ?? { count: 0, sum: 0 }
  current.count += 1
  current.sum += seconds
  state.observations.set(operation, current)
}

export const observeAuthorizationSeconds = (result: "granted" | "denied" | "expired" | "error", seconds: number) => {
  const current = state.authorizations.get(result) ?? { count: 0, sum: 0 }
  current.count += 1
  current.sum += seconds
  state.authorizations.set(result, current)
}

export const renderPrometheusMetrics = () => {
  const lines = [
    "# HELP app_email_delivery_total Password reset email delivery attempts.",
    "# TYPE app_email_delivery_total counter",
    "# HELP app_security_password_hash_upgrades_total Password hashes upgraded to Spring Security PBKDF2 v5_8 format.",
    "# TYPE app_security_password_hash_upgrades_total counter",
    "# HELP app_security_password_hash_seconds Time spent encoding and matching passwords.",
    "# TYPE app_security_password_hash_seconds summary",
    "# HELP app_security_authorization_seconds Time spent authorizing a session account.",
    "# TYPE app_security_authorization_seconds summary",
  ]
  for (const [key, counter] of state.counters) lines.push(`${key} ${counter.value}`)
  for (const [operation, observation] of state.observations) {
    const labels = `{operation="${operation}"}`
    lines.push(`app_security_password_hash_seconds_count${labels} ${observation.count}`)
    lines.push(`app_security_password_hash_seconds_sum${labels} ${observation.sum}`)
  }
  for (const [result, observation] of state.authorizations) {
    const labels = `{result="${result}",required_role="none",master_only="false"}`
    lines.push(`app_security_authorization_seconds_count${labels} ${observation.count}`)
    lines.push(`app_security_authorization_seconds_sum${labels} ${observation.sum}`)
  }
  lines.push(
    "# HELP process_uptime_seconds Process uptime in seconds.",
    "# TYPE process_uptime_seconds gauge",
    `process_uptime_seconds ${process.uptime()}`,
    "# HELP process_resident_memory_bytes Resident process memory in bytes.",
    "# TYPE process_resident_memory_bytes gauge",
    `process_resident_memory_bytes ${process.memoryUsage().rss}`,
  )
  return `${lines.join("\n")}\n`
}
