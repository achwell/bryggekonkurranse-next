# Bryggekonkurranse for Next.js

Next.js App Router-applikasjonen for Bryggekonkurranse. API-rutene kjører domenelogikk direkte mot MariaDB; applikasjonen trenger ikke Spring Boot for å betjene forespørsler.

```sh
npm install
npm run dev
```

## Releases

Push a version tag such as `v1.0.27` to run the GitHub Actions release workflow. It runs lint, tests, type checking and a production build, then publishes a tarball containing the standalone Next.js server as a GitHub Release asset. Run `node server.js` from the extracted archive. Configure the required database and session environment variables in the deployment environment; they are not included in the release archive.

Alle API-kall håndteres av eksplisitte Next.js Route Handlers under `src/app/api/v1`. Det finnes ingen proxy til Spring Boot. Innlogging, sesjoner og domenereglene kjøres i Next.js, med data lagret direkte i MariaDB. Konfigurer `DB_URL`, `DB_USER` og `DB_PASSWORD` for MariaDB, og `SESSION_ENCRYPTION_KEY` som 32 tilfeldige byte kodet som 64 heksadesimale tegn. Lokal utvikling har en fast utviklingsnøkkel; den må aldri brukes i produksjon.

## Databaseskjema

Kjør `npm run db:migrate` med `DB_URL`, `DB_USER` og `DB_PASSWORD` satt før første oppstart. Kommandoen oppretter skjemaet og importerer stilguidekatalogen for en tom database. En komplett database som allerede er migrert av Spring Liquibase gjenkjennes og adopteres som baseline uten å kjøre seedene en gang til. Ukjente eller delvis migrerte skjemaer avvises; inspiser slike databaser manuelt før du fortsetter. Nye endringer legges til som nye, versjonerte steg i `scripts/migrate-database.mjs` og `resources/db/changelog`.

## Health and metrics

`GET /api/health/live` reports process liveness, `GET /api/health/ready` checks MariaDB readiness, and `GET /api/metrics` exposes Prometheus text metrics when `METRICS_BEARER_TOKEN` is configured and sent as a bearer token. Application metrics cover password-reset email delivery, password hash upgrades, password hash encoding and matching times, and session authorization time/results. Metrics are process-local, so each application instance must be scraped separately.

Demo-dataene tilbakestilles automatisk av `.github/workflows/demo-data-reset.yml` mandag klokken 00:00 i `Europe/Oslo`. Workflowen er deaktivert som standard: sett Actions-variabelen `DEMO_DATA_RESET_ENABLED` til `true` og opprett hemmelighetene `DEMO_DB_URL`, `DEMO_DB_USER` og `DEMO_DB_PASSWORD`. Bruk en databasekonto med minst mulige rettigheter for demo-databasen. `npm run jobs:reset-demo-data` kjører samme reset manuelt når `DEMO_DATA_RESET_ENABLED=true` er satt, og sletter deretter demo-organisasjonen før den laster seed-dataene på nytt.
