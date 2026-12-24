import { Component, type ReactNode } from "react"

import { paths } from "@/app/paths"
import { t } from "@/i18n/messages"
import { primaryButton, secondaryButton } from "@/shared/buttonStyles"

const ErrorContent = ({ message }: { message: string }) => (
  <>
    <h1>{t("pageErrorTitle")}</h1>
    <p role="alert" className="mb-4">
      {message}
    </p>
    <button className={primaryButton} type="button" onClick={() => window.location.reload()}>
      {t("tryAgain")}
    </button>
  </>
)

export const CompetitionRouteError = () => <ErrorContent message={t("competitionPageError")} />

export const StyleGuidelinesRouteError = () => <ErrorContent message={t("styleGuidelinesPageError")} />

export const AdminUsersRouteError = () => <ErrorContent message={t("adminUsersPageError")} />

export const RouteError = () => <ErrorContent message={t("pageErrorMessage")} />

export const AppErrorPage = () => (
  <main className="mx-auto max-w-4xl px-4 py-7 sm:px-8 sm:py-10">
    <RouteError />
    <a href={paths.home} className={`${secondaryButton} ml-2`}>
      {t("backToHome")}
    </a>
  </main>
)

export class AppErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  static getDerivedStateFromError = () => ({ failed: true })
  render = () => (this.state.failed ? <AppErrorPage /> : this.props.children)
  state = { failed: false }
}
