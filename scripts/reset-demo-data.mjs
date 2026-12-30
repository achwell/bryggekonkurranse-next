import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import mariadb from "mariadb";

const demoOrganizationId = "00000000-0000-0000-0000-000000000001";
const demoUserPrefix = "e1000000-0000-4000-8000-%";
const resetLockName = "brygge-demo-data-reset";

const isOsloResetWindow = () => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Oslo",
    weekday: "short",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const localTime = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return localTime.weekday === "Mon" && localTime.hour === "00";
};

const getDatabaseOptions = () => {
  const configuredUrl = process.env.DB_URL ?? process.env.DATABASE_URL;
  if (!configuredUrl) throw new Error("DB_URL or DATABASE_URL must be configured");

  const databaseUrl = new URL(configuredUrl.replace(/^jdbc:/u, ""));
  return {
    host: databaseUrl.hostname,
    port: Number(databaseUrl.port || 3306),
    database: decodeURIComponent(databaseUrl.pathname.slice(1)),
    user: process.env.DB_USER ?? decodeURIComponent(databaseUrl.username),
    password: process.env.DB_PASSWORD ?? decodeURIComponent(databaseUrl.password),
    connectTimeout: 5000,
    multipleStatements: true,
  };
};

const hasReferencesOutsideDemoOrganization = async (connection) => {
  const checks = [
    [
      "SELECT COUNT(*) AS count FROM organization_memberships WHERE user_id LIKE ? AND organization_id <> ?",
      [demoUserPrefix, demoOrganizationId],
    ],
    [
      "SELECT COUNT(*) AS count FROM competitions WHERE organizer_id LIKE ? AND (organization_id IS NULL OR organization_id <> ?)",
      [demoUserPrefix, demoOrganizationId],
    ],
    [
      "SELECT COUNT(*) AS count FROM competition_organizers co JOIN competitions c ON c.id = co.competition_id WHERE co.user_id LIKE ? AND (c.organization_id IS NULL OR c.organization_id <> ?)",
      [demoUserPrefix, demoOrganizationId],
    ],
    [
      "SELECT COUNT(*) AS count FROM beer_entries e JOIN competitions c ON c.id = e.competition_id WHERE e.brewer_id LIKE ? AND (c.organization_id IS NULL OR c.organization_id <> ?)",
      [demoUserPrefix, demoOrganizationId],
    ],
    [
      "SELECT COUNT(*) AS count FROM judging_site_judges sj JOIN judging_sites s ON s.id = sj.site_id JOIN competitions c ON c.id = s.competition_id WHERE sj.judge_id LIKE ? AND (c.organization_id IS NULL OR c.organization_id <> ?)",
      [demoUserPrefix, demoOrganizationId],
    ],
    [
      "SELECT COUNT(*) AS count FROM judging_panel_members pm JOIN judging_panels p ON p.id = pm.panel_id JOIN competitions c ON c.id = p.competition_id WHERE pm.judge_id LIKE ? AND (c.organization_id IS NULL OR c.organization_id <> ?)",
      [demoUserPrefix, demoOrganizationId],
    ],
    [
      "SELECT COUNT(*) AS count FROM judging_round_panel_members rpm JOIN judging_rounds r ON r.id = rpm.round_id JOIN competitions c ON c.id = r.competition_id WHERE rpm.judge_id LIKE ? AND (c.organization_id IS NULL OR c.organization_id <> ?)",
      [demoUserPrefix, demoOrganizationId],
    ],
    [
      "SELECT COUNT(*) AS count FROM competition_judge_numbers n JOIN competitions c ON c.id = n.competition_id WHERE n.judge_id LIKE ? AND (c.organization_id IS NULL OR c.organization_id <> ?)",
      [demoUserPrefix, demoOrganizationId],
    ],
    [
      "SELECT COUNT(*) AS count FROM judging_assignments a JOIN beer_entries e ON e.id = a.entry_id JOIN competitions c ON c.id = e.competition_id WHERE a.judge_id LIKE ? AND (c.organization_id IS NULL OR c.organization_id <> ?)",
      [demoUserPrefix, demoOrganizationId],
    ],
  ];

  for (const [sql, values] of checks) {
    const rows = await connection.query(sql, values);
    if (Number(rows[0]?.count ?? 0) > 0) return true;
  }
  return false;
};

const resetDemoData = async () => {
  if (process.env.DEMO_DATA_RESET_ENABLED !== "true") {
    console.info(
      "Demo-resetten er deaktivert. Sett DEMO_DATA_RESET_ENABLED=true for å aktivere den.",
    );
    return;
  }

  if (process.env.DEMO_DATA_RESET_SCHEDULED === "true" && !isOsloResetWindow()) {
    console.info(
      "Demo-resetten hoppes over fordi kjøringen er utenfor mandag 00:00 i Europe/Oslo.",
    );
    return;
  }

  const connection = await mariadb.createConnection(getDatabaseOptions());
  try {
    const lockRows = await connection.query("SELECT GET_LOCK(?, 0) AS acquired", [resetLockName]);
    if (Number(lockRows[0]?.acquired ?? 0) !== 1) {
      console.info("En annen demo-reset kjører allerede; reset hoppes over.");
      return;
    }

    try {
      const rows = await connection.query(
        "SELECT COUNT(*) AS count FROM organizations WHERE id = ?",
        [demoOrganizationId],
      );
      if (Number(rows[0]?.count ?? 0) === 0) {
        console.info("Demo-data finnes ikke i denne databasen; ukentlig reset hoppes over.");
        return;
      }

      if (await hasReferencesOutsideDemoOrganization(connection)) {
        console.warn(
          "Demo-fixturebrukere har referanser utenfor demo-organisasjonen; reset hoppes over.",
        );
        return;
      }

      await connection.query(
        "DELETE FROM beer_entries WHERE competition_id IN (SELECT id FROM competitions WHERE organization_id = ?)",
        [demoOrganizationId],
      );
      await connection.query("DELETE FROM competitions WHERE organization_id = ?", [
        demoOrganizationId,
      ]);
      await connection.query("DELETE FROM local_accounts WHERE user_id LIKE ?", [demoUserPrefix]);
      await connection.query("DELETE FROM app_users WHERE id LIKE ?", [demoUserPrefix]);
      await connection.query("DELETE FROM organizations WHERE id = ?", [demoOrganizationId]);

      const scriptDirectory = dirname(fileURLToPath(import.meta.url));
      const seedSql = await readFile(
        resolve(scriptDirectory, "../resources/demo-reset.sql"),
        "utf8",
      );
      await connection.query(seedSql);
      console.info("Demo-dataene ble tilbakestilt fra grunnoppsettet.");
    } finally {
      try {
        await connection.query("SELECT RELEASE_LOCK(?) AS released", [resetLockName]);
      } catch (error) {
        console.warn("Klarte ikke å frigjøre demo-reset-låsen; forbindelsen lukkes.", error);
      }
    }
  } finally {
    await connection.end();
  }
};

try {
  await resetDemoData();
} catch (error) {
  console.error("Klarte ikke å tilbakestille demo-data.", error);
  process.exitCode = 1;
}
