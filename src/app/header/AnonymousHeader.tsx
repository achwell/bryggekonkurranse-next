import { FC } from "react"
import { NextNavLink as NavLink } from "@/shared/NextNavLink"

import { paths } from "@/app/paths"
import { t } from "@/i18n/messages"

interface Props {
  linkClass: string
  onNavigate: () => void
}
const AnonymousHeader: FC<Props> = ({ linkClass, onNavigate }) => {
  return (
    <>
      <NavLink href={paths.login} className={linkClass} onClick={onNavigate}>
        {t("signIn")}
      </NavLink>
      <NavLink href={paths.registration} className={linkClass} onClick={onNavigate}>
        {t("createAccount")}
      </NavLink>
    </>
  )
}
export { AnonymousHeader }
