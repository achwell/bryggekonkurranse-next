import clsx from "clsx"
import { usePathname, useSearchParams } from "next/navigation"
import { createContext, useContext, useEffect } from "react"

import { Header } from "@/app/header/Header"
import { MobileBottomNav } from "@/app/MobileBottomNav"
import { useLogoutMutation, useProfileQuery } from "@/features/auth/sessionApi"
import { useCompetitionsPageQuery } from "@/features/competitions/competitionsApi"
import { t } from "@/i18n/messages"
import { secondaryButton } from "@/shared/buttonStyles"
import { useIsMobile } from "@/shared/useIsMobile"
import type { Profile } from "@/types"

import { paths } from "./paths"

export type SessionContext = {
  profile: Profile | null
  checkingSession: boolean
  refreshSession: () => Promise<void>
}

const RouteSessionContext = createContext<SessionContext | null>(null)
export const useRouteSession = () => {
  const context = useContext(RouteSessionContext)
  if (!context) throw new Error("Route session is not available outside the app layout")
  return context
}

export const AppShell = ({ children }: { children: React.ReactNode }) => {
  const { data: profile, isLoading, isFetching, isError, refetch } = useProfileQuery()
  const selectedOrganizationId = localStorage.getItem("selectedOrganizationId")

  const pathname = usePathname()
  const params = useSearchParams()
  const search = params.toString() ? `?${params.toString()}` : ""
  const hash = typeof window === "undefined" ? "" : window.location.hash
  const isMobile = useIsMobile()
  const activeOrganizationId =
    profile?.organizations.find((org) => org.id === selectedOrganizationId)?.id ?? profile?.organizations[0]?.id
  const competitionCount =
    useCompetitionsPageQuery(
      {
        organizationId: activeOrganizationId,
        page: 0,
        size: 1,
        archived: false,
        search: "",
        sort: "name",
        direction: "asc",
      },
      Boolean(profile),
    ).data?.totalItems ?? 0
  const compactForm = [
    paths.login,
    paths.registration,
    paths.createOrganization,
    paths.forgotPassword,
    paths.resetPassword,
  ].includes(pathname)
  const isAdmin =
    profile?.roles.includes("MASTER") || profile?.organizations.some((org) => org.roles.includes("ADMIN")) || false
  const isMaster = profile?.roles.includes("MASTER") ?? false

  useEffect(() => {
    if (!profile) return
    if (
      !selectedOrganizationId ||
      !profile.organizations.some((organization) => organization.id === selectedOrganizationId)
    ) {
      const fallback = profile.organizations[0]?.id ?? null
      if (fallback) localStorage.setItem("selectedOrganizationId", fallback)
      else localStorage.removeItem("selectedOrganizationId")
    }
  }, [profile, selectedOrganizationId])

  const logout = useLogoutMutation()
  const loggingOut = logout.isPending
  const logoutFailed = logout.isError

  const refreshSession = async () => {
    await refetch({ throwOnError: true })
  }

  return (
    <div className="min-h-dvh min-w-0">
      <Header
        organizations={profile?.organizations ?? []}
        isAdmin={isAdmin}
        isMaster={isMaster}
        signedIn={profile === undefined ? undefined : profile !== null}
        logoutDisabled={isFetching || loggingOut}
        logoutFailed={logoutFailed}
        onLogout={() => logout.mutate()}
      />
      <main
        className={clsx("mx-auto w-full min-w-0 px-4 py-7 sm:px-8 sm:py-10", compactForm ? "max-w-4xl" : "max-w-7xl")}
      >
        <div
          className={clsx({
            "mx-auto rounded-lg border border-line-subtle bg-white p-5 sm:p-8": compactForm,
            "max-w-lg": compactForm && pathname !== paths.registration && pathname !== paths.createOrganization,
          })}
        >
          {isLoading && (
            <output className="flex items-center gap-3 py-2" aria-live="polite">
              <span
                aria-hidden="true"
                className="size-5 animate-spin rounded-full border-2 border-line-control border-t-malt-400"
              />
              {t("checkingYourSignIn")}
            </output>
          )}
          {!isLoading && isError && (
            <div className="flex flex-wrap items-center gap-3" role="alert">
              <p className="error">{t("couldNotCheckYourSignIn")}</p>
              <button className={secondaryButton} type="button" onClick={() => void refetch()} disabled={isFetching}>
                {t("tryAgain")}
              </button>
            </div>
          )}
          {!isLoading && !isError && (
            <RouteSessionContext.Provider
              value={{ profile: profile ?? null, checkingSession: isFetching || loggingOut, refreshSession }}
            >
              {children}
            </RouteSessionContext.Provider>
          )}
        </div>
      </main>
      {isMobile && profile && (
        <MobileBottomNav
          profile={profile}
          pathname={pathname}
          search={search}
          hash={hash}
          competitionCount={competitionCount}
        />
      )}
    </div>
  )
}
