import { Navigate, useLocation, useNavigate } from "@/shared/nextRouterHooks"

import { useRouteSession } from "@/app/LegacyLayout"
import { paths } from "@/app/paths"
import { RegistrationForm } from "@/features/auth/RegistrationForm"
import { t } from "@/i18n/messages"

export const Component = () => {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { profile } = useRouteSession()
  const organizationRegistration = pathname === paths.createOrganization

  if (profile) return <Navigate to={paths.account} />

  return (
    <RegistrationForm
      organizationRegistration={organizationRegistration}
      onRegistered={() =>
        navigate(paths.login, {
          replace: true,
          state: {
            message: t(
              organizationRegistration ? "organizationAndAdminCreatedSignIn" : "yourAccountHasBeenCreatedYouCanNowSign",
            ),
          },
        })
      }
      onCancel={() => navigate(paths.login)}
    />
  )
}
