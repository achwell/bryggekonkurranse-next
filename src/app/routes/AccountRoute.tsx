import { Navigate } from "@/shared/nextRouterHooks"

import { useRouteSession } from "@/app/LegacyLayout"
import { paths } from "@/app/paths"
import { Account } from "@/features/account/Account"

export const Component = () => {
  const { profile, checkingSession, refreshSession } = useRouteSession()

  return profile ? (
    <Account profile={profile} checkingSession={checkingSession} refreshSession={refreshSession} />
  ) : (
    <Navigate to={paths.login} />
  )
}
