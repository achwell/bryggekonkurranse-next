import { readFile } from "node:fs/promises"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

import mariadb from "mariadb"

const demoOrganizationId = "00000000-0000-0000-0000-000000000001"
const demoUserPrefix = "e1000000-0000-4000-8000-%"

const isOsloResetWindow = () => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Oslo",
    weekday: "short",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date())
  const localTime = Object.fromEntries(parts.map(({ type, value }) => [type, value]))
  return localTime.weekday === "Mon" && localTime.hour === "00"
}

const getDatabaseOptions = () => {
  const configuredUrl = process.env.DB_URL ?? process.env.DATABASE_URL
  if (!configuredUrl) throw new Error("DB_URL or DATABASE_URL must be configured")

  const databaseUrl = new URL(configuredUrl.replace(/^jdbc:/u, ""))
  return {
    host: databaseUrl.hostname,
    port: Number(databaseUrl.port || 3306),
    database: decodeURIComponent(databaseUrl.pathname.slice(1)),
    user: process.env.DB_USER ?? decodeURIComponent(databaseUrl.username),
    password: process.env.DB_PASSWORD ?? decodeURIComponent(databaseUrl.password),
    connectTimeout: 5000,
    multipleStatements: true,
  }
}

const resetDemoData = async () => {
  if (process.env.DEMO_DATA_RESET_ENABLED !== "true") {
    console.info("Demo-resetten er deaktivert. Sett DEMO_DATA_RESET_ENABLED=true for å aktivere den.")
    return
  }

  if (process.env.DEMO_DATA_RESET_SCHEDULED === "true" && !isOsloResetWindow()) {
    console.info("Demo-resetten hoppes over fordi kjøringen er utenfor mandag 00:00 i Europe/Oslo.")
    return
  }

  const connection = await mariadb.createConnection(getDatabaseOptions())
  try {
    const rows = await connection.query(
      "SELECT COUNT(*) AS count FROM organizations WHERE id = ?",
      [demoOrganizationId],
    )
    if (Number(rows[0]?.count ?? 0) === 0) {
      console.info("Demo-data finnes ikke i denne databasen; ukentlig reset hoppes over.")
      return
    }

    await connection.query(
      "DELETE FROM beer_entries WHERE competition_id IN (SELECT id FROM competitions WHERE organization_id = ?)",
      [demoOrganizationId],
    )
    await connection.query("DELETE FROM competitions WHERE organization_id = ?", [demoOrganizationId])
    await connection.query("DELETE FROM local_accounts WHERE user_id LIKE ?", [demoUserPrefix])
    await connection.query("DELETE FROM app_users WHERE id LIKE ?", [demoUserPrefix])
    await connection.query("DELETE FROM organizations WHERE id = ?", [demoOrganizationId])

    const scriptDirectory = dirname(fileURLToPath(import.meta.url))
    const seedSql = await readFile(resolve(scriptDirectory, "../resources/demo-reset.sql"), "utf8")
    await connection.query(seedSql)
    console.info("Demo-dataene ble tilbakestilt fra grunnoppsettet.")
  } finally {
    await connection.end()
  }
}

try {
  await resetDemoData()
} catch (error) {
  console.error("Klarte ikke å tilbakestille demo-data.", error)
  process.exitCode = 1
}
