import { Navigate } from "@/shared/nextRouterHooks"

import { useRouteSession } from "@/app/LegacyLayout"
import { paths } from "@/app/paths"
import { StyleGuidelines } from "@/features/style-guidelines/StyleGuidelines"

export const Component = () => {
  const { profile, refreshSession } = useRouteSession()

  return profile ? (
    <StyleGuidelines
      isAdmin={profile.roles.includes("MASTER") || profile.organizations.some((org) => org.roles.includes("ADMIN"))}
      refreshSession={refreshSession}
    />
  ) : (
    <Navigate to={paths.login} />
  )
}
