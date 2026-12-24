import { Navigate } from "@/shared/nextRouterHooks"

import { useRouteSession } from "@/app/LegacyLayout"
import { paths } from "@/app/paths"
import { Competitions } from "@/features/competitions/Competitions"

export const Component = () => {
  const { profile, refreshSession } = useRouteSession()

  return profile ? (
    <Competitions profile={profile} refreshSession={refreshSession} />
  ) : (
    <Navigate to={paths.login} />
  )
}
