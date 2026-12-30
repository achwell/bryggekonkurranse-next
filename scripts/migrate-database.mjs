import { createHash } from "node:crypto"
import { readFile } from "node:fs/promises"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

import mariadb from "mariadb"

const lockName = "brygge-next-schema-migrations"
const changelogDirectory = resolve(dirname(fileURLToPath(import.meta.url)), "../resources/db/changelog")
const changes = [
  { id: "001-create-database-schema", file: "001-create-schema.sql", delimiter: "$$" },
  {
    id: "001-initialize-registration-state",
    sql: "INSERT INTO registration_state (id, first_user_created) VALUES ('00000000-0000-0000-0000-000000000001', FALSE)",
  },
  { id: "002-import-norbrygg-2025", file: "002-import-norbrygg-all.sql" },
  { id: "003-brewers-association-2026", file: "003-import-brewers-association-all.sql" },
  { id: "004-bjcp-beer-2015", file: "004-bjcp-beer-2015.sql" },
  { id: "005-bjcp-beer-2021", file: "005-bjcp-beer-2021.sql" },
  { id: "006-bjcp-mead-2015", file: "006-bjcp-mead-2015.sql" },
  { id: "007-bjcp-cider-2015", file: "007-bjcp-cider-2015.sql" },
  { id: "008-bjcp-cider-2025", file: "008-bjcp-cider-2025.sql" },
  { id: "009-import-shbf-2020", file: "009-import-shbf.sql" },
  { id: "010-import-dod-2022", file: "010-import-dod.sql" },
  { id: "011-import-world-beer-awards-2026", file: "011-import-wba.sql" },
  { id: "012-import-brussels-beer-challenge-2026", file: "012-import-bbc.sql" },
  { id: "013-import-european-beer-star-2026", file: "013-import-european-beer-star.sql" },
]

const getDatabaseOptions = () => {
  const configuredUrl = process.env.DB_URL ?? process.env.DATABASE_URL
  if (!configuredUrl) throw new Error("DB_URL or DATABASE_URL must be configured")
  const url = new URL(configuredUrl.replace(/^jdbc:/u, ""))
  return {
    host: url.hostname,
    port: Number(url.port || 3306),
    database: decodeURIComponent(url.pathname.slice(1)),
    user: process.env.DB_USER ?? decodeURIComponent(url.username),
    password: process.env.DB_PASSWORD ?? decodeURIComponent(url.password),
    connectTimeout: 5000,
    multipleStatements: true,
  }
}

const loadChange = async (change) => {
  const sql = change.sql ?? await readFile(resolve(changelogDirectory, change.file), "utf8")
  return {
    ...change,
    sql: change.delimiter ? sql.replaceAll(change.delimiter, "") : sql,
    checksum: createHash("sha256").update(sql).digest("hex"),
  }
}

const tableExists = async (connection, tableName) => {
  const rows = await connection.query(
    "SELECT EXISTS(SELECT 1 FROM information_schema.tables WHERE table_schema=DATABASE() AND LOWER(table_name)=LOWER(?)) AS found",
    [tableName],
  )
  return Number(rows[0]?.found ?? 0) === 1
}

const adoptLiquibaseBaseline = async (connection, loadedChanges) => {
  if (!(await tableExists(connection, "app_users"))) return false
  if (!(await tableExists(connection, "DATABASECHANGELOG"))) {
    throw new Error("Existing database has no Liquibase history; refusing to assume its schema is compatible")
  }

  const expectedIds = loadedChanges.map(({ id }) => id)
  const appliedRows = await connection.query(
    `SELECT ID AS id, AUTHOR AS author FROM DATABASECHANGELOG WHERE ID IN (${expectedIds.map(() => "?").join(",")})`,
    expectedIds,
  )
  const applied = new Set(appliedRows.filter(({ author }) => author === "bryggerkonkurranse").map(({ id }) => id))
  if (applied.size !== expectedIds.length) {
    throw new Error("Existing Liquibase database is incomplete; refusing to adopt it as the Next schema baseline")
  }

  for (const change of loadedChanges) {
    await connection.query(
      "INSERT INTO next_schema_migrations (id, checksum, status) VALUES (?, ?, 'applied')",
      [change.id, change.checksum],
    )
  }
  console.info("Adopted the complete existing Liquibase schema and style catalog as the Next baseline.")
  return true
}

const migrateDatabase = async () => {
  const loadedChanges = await Promise.all(changes.map(loadChange))
  const connection = await mariadb.createConnection(getDatabaseOptions())
  let locked = false
  try {
    const lockRows = await connection.query("SELECT GET_LOCK(?, 0) AS acquired", [lockName])
    locked = Number(lockRows[0]?.acquired ?? 0) === 1
    if (!locked) throw new Error("Another database migration is already running")

    await connection.query(`CREATE TABLE IF NOT EXISTS next_schema_migrations (
      id VARCHAR(128) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
      checksum CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      status VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      applied_at TIMESTAMP(6) NULL DEFAULT NULL,
      CONSTRAINT ck_next_schema_migration_status CHECK (status IN ('started', 'applied'))
    ) ENGINE=InnoDB`)

    const prior = await connection.query("SELECT id FROM next_schema_migrations LIMIT 1")
    if (prior.length === 0) {
      const adopted = await adoptLiquibaseBaseline(connection, loadedChanges)
      if (!adopted) {
        const tables = await connection.query(
          "SELECT COUNT(*) AS count FROM information_schema.tables WHERE table_schema=DATABASE() AND LOWER(table_name) NOT IN ('next_schema_migrations', 'databasechangelog', 'databasechangeloglock')",
        )
        if (Number(tables[0]?.count ?? 0) !== 0) {
          throw new Error("Database is not empty and has no complete Liquibase baseline; refusing to migrate it")
        }
      }
    }

    for (const change of loadedChanges) {
      const rows = await connection.query(
        "SELECT checksum, status FROM next_schema_migrations WHERE id=? LIMIT 1",
        [change.id],
      )
      const existing = rows[0]
      if (existing?.status === "applied") {
        if (existing.checksum !== change.checksum) {
          throw new Error(`Applied migration ${change.id} has changed; add a new migration instead`)
        }
        continue
      }
      if (existing) throw new Error(`Migration ${change.id} was interrupted; inspect the database before retrying`)

      await connection.query(
        "INSERT INTO next_schema_migrations (id, checksum, status) VALUES (?, ?, 'started')",
        [change.id, change.checksum],
      )
      await connection.query(change.sql)
      await connection.query(
        "UPDATE next_schema_migrations SET status='applied', applied_at=CURRENT_TIMESTAMP(6) WHERE id=?",
        [change.id],
      )
      console.info(`Applied database migration ${change.id}.`)
    }
  } finally {
    if (locked) {
      try {
        await connection.query("SELECT RELEASE_LOCK(?)", [lockName])
      } catch (error) {
        console.warn("Could not release the database migration lock; the connection will close.", error)
      }
    }
    await connection.end()
  }
}

try {
  await migrateDatabase()
} catch (error) {
  console.error("Database migration failed.", error)
  process.exitCode = 1
}
