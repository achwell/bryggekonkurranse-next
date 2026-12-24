import Link from "next/link"

import { t } from "@/i18n/messages"
import type { Profile } from "@/types"

import { paths } from "./paths"

export const MobileBottomNav = ({
  profile,
  pathname,
  search,
  hash,
  competitionCount,
}: {
  profile: Profile
  pathname: string
  search: string
  hash: string
  competitionCount: number
}) => (
  <nav
    className={`mobile__bottom-nav${profile.roles.includes("MASTER") || profile.organizations.some((org) => org.roles.includes("JUDGE")) ? " mobile__bottom-nav--judge" : ""}${profile.roles.includes("BREWER") ? " mobile__bottom-nav--brewer" : ""}`}
    aria-label={t("mobileNavigation")}
  >
    <Link
      href={paths.competitions}
      aria-label={t("competitions")}
      aria-current={pathname === paths.competitions && !search.includes("mobil=dommer") ? "page" : undefined}
    >
      <span aria-hidden="true">⌂</span>
      <small>{t("competitions")}</small>
    </Link>
    {competitionCount > 1 && (
      <Link
        href={`${paths.competitions}#all-competitions`}
        aria-label={t("allCompetitions")}
        aria-current={hash === "#all-competitions" ? "page" : undefined}
      >
        <span aria-hidden="true">☷</span>
        <small>{t("allCompetitions")}</small>
      </Link>
    )}
    {(profile.roles.includes("MASTER") || profile.organizations.some((org) => org.roles.includes("JUDGE"))) && (
      <Link
        href={`${paths.competitions}?mobil=dommer`}
        aria-label={t("judge")}
        aria-current={search.includes("mobil=dommer") ? "page" : undefined}
      >
        <span aria-hidden="true">✦</span>
        <small>{t("judge")}</small>
      </Link>
    )}
    {profile.roles.includes("BREWER") && (
      <Link
        href={`${paths.competitions}?mobil=brygger`}
        aria-label={t("brewer")}
        aria-current={search.includes("mobil=brygger") ? "page" : undefined}
      >
        <span aria-hidden="true">◉</span>
        <small>{t("brewer")}</small>
      </Link>
    )}
    <Link href={paths.account} aria-label={t("myAccount")} aria-current={pathname === paths.account ? "page" : undefined}>
      <span aria-hidden="true">◯</span>
      <small>{t("myAccount")}</small>
    </Link>
  </nav>
)
