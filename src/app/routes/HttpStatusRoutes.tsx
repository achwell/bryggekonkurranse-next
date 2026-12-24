import { paths } from "@/app/paths"
import { t } from "@/i18n/messages"

import { StatusPage } from "./StatusPage"

export const Unauthorized = () => (
  <StatusPage
    statusCode={401}
    title={t("unauthorizedPageTitle")}
    message={t("unauthorizedPageMessage")}
    actionPath={paths.login}
    actionLabel={t("signIn")}
  />
)

export const Forbidden = () => (
  <StatusPage statusCode={403} title={t("forbiddenPageTitle")} message={t("forbiddenPageMessage")} />
)
