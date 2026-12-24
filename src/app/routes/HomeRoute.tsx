import Link from "next/link"
import { useState } from "react"

import { ApiRequestError } from "@/api/client"
import { useRouteSession } from "@/app/LegacyLayout"
import { paths } from "@/app/paths"
import { useLoginMutation } from "@/features/auth/sessionApi"
import { t } from "@/i18n/messages"
import { primaryButton, secondaryButton } from "@/shared/buttonStyles"
import { Navigate, useNavigate } from "@/shared/nextRouterHooks"

const demoPassword = "BryggeTest-2026!"
const demoGroups = [
  {
    role: "BREWER",
    label: "brewer",
    emails: Array.from({ length: 10 }, (_, index) => `brygger${String(index + 1).padStart(2, "0")}@bryggetest.example`),
  },
  {
    role: "JUDGE",
    label: "judge",
    emails: Array.from({ length: 6 }, (_, index) => `dommer${String(index + 1).padStart(2, "0")}@bryggetest.example`),
  },
  {
    role: "ORGANIZER",
    label: "organizer",
    emails: Array.from({ length: 4 }, (_, index) => `arrangor${String(index + 1).padStart(2, "0")}@bryggetest.example`),
  },
] as const

export const Component = () => {
  const { profile, refreshSession } = useRouteSession()
  const loginMutation = useLoginMutation()
  const navigate = useNavigate()
  const [busyEmail, setBusyEmail] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  if (profile) return <Navigate to={paths.competitions} />

  const demoSignIn = async (email: string) => {
    setBusyEmail(email)
    setError(null)
    try {
      await loginMutation.mutateAsync({ body: { email, password: demoPassword }, throwOnError: true })
      await refreshSession()
      navigate(paths.competitions, { replace: true })
    } catch (failure) {
      setError(failure instanceof ApiRequestError ? t("demoLoginUnavailable") : t("somethingWentWrongPleaseTryAgain"))
      setBusyEmail(null)
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-8">
      <section className="grid gap-3 text-center">
        <h1 className="font-serif text-3xl font-bold text-ink sm:text-4xl">{t("appTitle")}</h1>
        <p className="mx-auto max-w-2xl text-lg text-ink-muted">{t("welcomeIntro")}</p>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <section
          id="demo-login"
          className="grid content-start gap-4 rounded-lg border border-line-subtle bg-white p-5 shadow-sm sm:p-7"
        >
          <div>
            <h2 className="font-serif text-2xl font-bold">{t("demoLogin")}</h2>
            <p className="mt-2 text-ink-muted">{t("demoLoginDescription")}</p>
            <p className="mt-2 text-sm text-ink-muted" role="note">
              {t("demoDataResetNotice")}
            </p>
          </div>
          <div className="grid gap-2">
            {demoGroups.map((group) => (
              <button
                key={group.role}
                type="button"
                className={primaryButton}
                disabled={busyEmail !== null}
                aria-busy={busyEmail === group.emails[0]}
                onClick={() => void demoSignIn(group.emails[0])}
              >
                {busyEmail === group.emails[0] ? t("signingIn") : t("demoLoginAsRole", { role: t(group.label) })}
              </button>
            ))}
          </div>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <details className="rounded border border-line-subtle p-3">
            <summary className="cursor-pointer font-semibold">{t("availableDemoUsers")}</summary>
            <p className="mt-3 text-sm text-ink-muted">{t("demoPasswordIs", { password: demoPassword })}</p>
            <div className="mt-3 grid gap-3">
              {demoGroups.map((group) => (
                <section key={group.role}>
                  <h3 className="font-semibold">{t(group.label)}</h3>
                  <ul className="list-inside list-disc text-sm">
                    {group.emails.map((email) => (
                      <li key={email}>
                        <code>{email}</code>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </details>
        </section>

        <div className="grid gap-5">
          <section className="grid content-start gap-3 rounded-lg border border-line-subtle bg-white p-5 shadow-sm sm:p-7">
            <h2 className="font-serif text-2xl font-bold">{t("createOrganizationWithAdmin")}</h2>
            <p className="text-ink-muted">{t("organizationRegistrationDescription")}</p>
            <Link className={primaryButton} href={paths.createOrganization}>
              {t("createOrganizationWithAdmin")}
            </Link>
          </section>
          <section className="grid content-start gap-3 rounded-lg border border-line-subtle bg-white p-5 shadow-sm sm:p-7">
            <h2 className="font-serif text-2xl font-bold">{t("createAccount")}</h2>
            <p className="text-ink-muted">{t("userRegistrationDescription")}</p>
            <Link className={secondaryButton} href={paths.registration}>
              {t("createAnAccount")}
            </Link>
          </section>
          <section className="grid content-start gap-3 rounded-lg border border-line-subtle bg-white p-5 shadow-sm sm:p-7">
            <h2 className="font-serif text-2xl font-bold">{t("signIn")}</h2>
            <p className="text-ink-muted">{t("signInDescription")}</p>
            <Link className={secondaryButton} href={paths.login}>
              {t("signIn")}
            </Link>
            <Link className="switch" href={paths.forgotPassword}>
              {t("forgotPassword")}
            </Link>
          </section>
        </div>
      </div>
    </div>
  )
}
