import { Navigate } from "@/shared/nextRouterHooks"

import { useRouteSession } from "@/app/LegacyLayout"
import { paths } from "@/app/paths"
import { Organizations } from "@/features/admin/Organizations"
import { t } from "@/i18n/messages"

import { StatusPage } from "./StatusPage"

export const Component = () => {
  const { profile } = useRouteSession()
  if (!profile) return <Navigate to={paths.login} />
  if (!profile.roles.includes("MASTER")) {
    return <StatusPage statusCode={403} title={t("forbiddenPageTitle")} message={t("forbiddenPageMessage")} />
  }
  return <Organizations />
}
