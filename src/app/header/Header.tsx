import clsx from "clsx"
import { type FC, useEffect, useRef } from "react"
import Link from "next/link"

import { AnonymousHeader } from "@/app/header/AnonymousHeader"
import { LoggedInHeader } from "@/app/header/LoggedInHeader"
import { paths } from "@/app/paths"
import { getLanguage, setLanguage, type Language } from "@/i18n/language"
import { t } from "@/i18n/messages"
import { useIsMobile } from "@/shared/useIsMobile"

const LanguageFlag = ({ language }: { language: Language }) =>
  language === "nb" ? (
    <svg aria-hidden="true" className="h-5 w-7" viewBox="0 0 22 16">
      <path fill="#ba0c2f" d="M0 0h22v16H0z" />
      <path fill="#fff" d="M6 0h4v16H6zM0 6h22v4H0z" />
      <path fill="#00205b" d="M7 0h2v16H7zM0 7h22v2H0z" />
    </svg>
  ) : (
    <svg aria-hidden="true" className="h-5 w-7" viewBox="0 0 60 30">
      <path fill="#012169" d="M0 0h60v30H0z" />
      <path stroke="#fff" strokeWidth="6" d="M0 0l60 30M60 0L0 30" />
      <path fill="#c8102e" d="M0 0h4l26 13v2zM60 0v2L34 15h-4zM60 30h-4L30 17v-2zM0 30v-2l26-13h4z" />
      <path stroke="#fff" strokeWidth="10" d="M30 0v30M0 15h60" />
      <path stroke="#c8102e" strokeWidth="6" d="M30 0v30M0 15h60" />
    </svg>
  )

type Props = {
  organizations: { id: string; name: string; logoDataUrl?: string | null }[]
  isAdmin: boolean
  isMaster: boolean
  signedIn: boolean | undefined
  logoutDisabled: boolean
  logoutFailed: boolean
  onLogout: () => void
}

const Header: FC<Props> = ({
  organizations = [],
  isAdmin,
  isMaster,
  signedIn,
  logoutDisabled,
  logoutFailed,
  onLogout,
}: Props) => {
  const linkClass =
    "site-nav-link flex min-h-11 items-center rounded-sm px-3 text-sm font-semibold text-accent-strong hover:bg-surface-highlight"
  const selectedOrganizationId = localStorage.getItem("selectedOrganizationId")
  const activeOrganization =
    organizations.find((organization) => organization.id === selectedOrganizationId) ?? organizations[0]
  const language = getLanguage()
  const isMobile = useIsMobile()
  const menu = useRef<HTMLDetailsElement>(null)
  const menuButton = useRef<HTMLElement>(null)
  const closeMenu = () => {
    if (menu.current) menu.current.open = false
  }

  useEffect(() => {
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && menu.current?.open) {
        menu.current.open = false
        menuButton.current?.focus()
      }
    }
    const dismissOnOutsideClick = (event: MouseEvent) => {
      if (menu.current?.open && event.target instanceof Node && !menu.current.contains(event.target)) {
        menu.current.open = false
      }
    }
    document.addEventListener("keydown", dismissOnEscape)
    document.addEventListener("click", dismissOnOutsideClick)
    return () => {
      document.removeEventListener("keydown", dismissOnEscape)
      document.removeEventListener("click", dismissOnOutsideClick)
    }
  }, [])

  return (
    <header className="border-b border-line-subtle bg-white">
      <div className="border-b-4 border-malt-300 bg-ink text-white">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-4 sm:gap-4 sm:px-8 sm:py-5">
          <Link
            href={paths.home}
            className="min-w-0 flex-1 wrap-anywhere rounded-sm font-serif text-base font-bold tracking-tight sm:text-2xl"
          >
            {signedIn && activeOrganization?.logoDataUrl && (
              <img
                className="mr-2 inline-block size-8 object-contain align-middle"
                src={activeOrganization.logoDataUrl}
                alt={t("organizationLogo")}
              />
            )}
            {signedIn && activeOrganization ? activeOrganization.name : t("appTitle")}
            <span className="ml-3 hidden align-middle font-sans text-sm font-normal tracking-normal text-white/75 sm:inline">
              {t("mobileTagline")}
            </span>
          </Link>
          {isMobile && signedIn && organizations.length > 1 && (
            <label className="mobile__org-picker sm:hidden">
              <span className="sr-only">{t("organization")}</span>
              <select
                aria-label={t("organization")}
                value={activeOrganization?.id ?? ""}
                onChange={(event) => {
                  localStorage.setItem("selectedOrganizationId", event.target.value)
                  window.location.reload()
                }}
              >
                {organizations.map((organization) => (
                  <option key={organization.id} value={organization.id}>
                    {organization.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <fieldset aria-label={t("language")} className="flex shrink-0 items-center gap-0.5 sm:gap-1">
            {(["nb", "en"] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-label={t(option === "nb" ? "norwegian" : "english")}
                aria-pressed={language === option}
                title={t(option === "nb" ? "norwegian" : "english")}
                className={clsx(
                  "flex min-h-11 min-w-11 items-center justify-center rounded-sm border-2 hover:bg-white/15",
                  {
                    "border-malt-300 bg-white/10": language === option,
                    "border-transparent": language !== option,
                  },
                )}
                onClick={() => {
                  if (option === language) return
                  setLanguage(option)
                  window.location.reload()
                }}
              >
                <LanguageFlag language={option} />
              </button>
            ))}
          </fieldset>
          {!isMobile && signedIn !== undefined && (
            <details ref={menu} className="group relative shrink-0">
              <summary
                ref={menuButton}
                aria-label={t("mainMenu")}
                title={t("mainMenu")}
                className="flex size-11 cursor-pointer list-none items-center justify-center rounded-sm border border-white/30 hover:bg-white/15 [&::-webkit-details-marker]:hidden"
              >
                <span aria-hidden="true" className="grid w-5 gap-1 group-open:hidden">
                  <span className="h-0.5 bg-current" />
                  <span className="h-0.5 bg-current" />
                  <span className="h-0.5 bg-current" />
                </span>
                <span aria-hidden="true" className="relative hidden size-5 items-center group-open:grid">
                  <span className="absolute h-0.5 w-5 rotate-45 bg-current" />
                  <span className="absolute h-0.5 w-5 -rotate-45 bg-current" />
                </span>
              </summary>
              <nav
                aria-label={t("mainMenu")}
                className="absolute right-0 top-full z-20 mt-2 grid max-h-[calc(100dvh-6rem)] w-64 max-w-[calc(100vw-1.5rem)] gap-1 overflow-y-auto rounded-md border border-line-subtle bg-white p-1.5 text-ink shadow-lg"
              >
                {signedIn ? (
                  <LoggedInHeader
                    organizations={organizations}
                    linkClass={linkClass}
                    isAdmin={isAdmin}
                    isMaster={isMaster}
                    logoutDisabled={logoutDisabled}
                    onLogout={() => {
                      closeMenu()
                      menuButton.current?.focus()
                      onLogout()
                    }}
                    onNavigate={closeMenu}
                  />
                ) : (
                  <AnonymousHeader linkClass={linkClass} onNavigate={closeMenu} />
                )}
              </nav>
            </details>
          )}
        </div>
      </div>
      {signedIn && logoutFailed && (
        <p className="error mx-auto max-w-7xl px-4 pb-2 sm:px-8" role="alert">
          {t("couldNotSignOutPleaseTryAgain")}
        </p>
      )}
    </header>
  )
}
export { Header }
