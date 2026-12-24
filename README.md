# Next.js-utgave

Separat Next.js-grunnversjon for Bryggekonkurranse. Den eksisterende Vite-appen er fortsatt hovedløsningen; dette prosjektet gir et App Router-skall og ruter for de sentrale sidene.

```sh
npm install
npm run dev
```

## Releases

Push a version tag such as `v1.0.27` to run the GitHub Actions release workflow. It runs lint, tests, type checking and a production build, then publishes a tarball containing the standalone Next.js server as a GitHub Release asset. Run `node server.js` from the extracted archive. Configure the required database, session and backend environment variables in the deployment environment; they are not included in the release archive.

Sett `BACKEND_URL` til backendens origin (standard `http://127.0.0.1:8080`). `/api/*` går gjennom Next.js App Router-handlere server-side. API-kall og sesjonscookies videresendes til Spring Boot. Konkurranselisten `/api/v1/competitions/page` utfører søk, statusfilter, sortering og paginering i Next.js etter at Spring har håndhevet bruker- og konkurransetilgang.

Next lagrer Spring-økt-ID-en i en AES-GCM-kryptert, HttpOnly-cookie kalt `brygge_session`, og pakker den ut server-side ved videresending til API-et. CSRF, innlogging og logout har egne Route Handlers. Next verifiserer lokale passord mot MariaDB med Spring Securitys PBKDF2-HMAC-SHA256-format før den ber Spring om en kortlivet signert kompatibilitetsøkt. Konfigurer `DB_URL`, `DB_USER` og `DB_PASSWORD` for MariaDB, `SESSION_ENCRYPTION_KEY` som 32 tilfeldige byte kodet som 64 heksadesimale tegn, og `NEXT_AUTH_BRIDGE_SECRET` med minst 32 tilfeldige byte i produksjon. Lokal utvikling har egne faste utviklingsnøkler; de må aldri brukes i produksjon.

Nettleserens øktcookie, PBKDF2-passordkontroll og økttransport håndteres av Next. Spring Security verifiserer den signerte identitetsattesten og eier fortsatt kompatibilitetsøkten for de eksisterende API-ene. Konkurransenes databasebaserte synlighetsregler, oppretting og endring, samt dommerarbeidsflyter og administrasjon kjører fortsatt i Kotlin/Spring Boot. Disse delene må porteres trinnvis før Spring kan fjernes.

Demo-dataene tilbakestilles automatisk av `.github/workflows/demo-data-reset.yml` mandag klokken 00:00 i `Europe/Oslo`. Workflowen er deaktivert som standard: sett Actions-variabelen `DEMO_DATA_RESET_ENABLED` til `true` og opprett hemmelighetene `DEMO_DB_URL`, `DEMO_DB_USER` og `DEMO_DB_PASSWORD`. Bruk en databasekonto med minst mulige rettigheter for demo-databasen. `npm run jobs:reset-demo-data` kjører samme reset manuelt når `DEMO_DATA_RESET_ENABLED=true` er satt, og sletter deretter demo-organisasjonen før den laster seed-dataene på nytt.
