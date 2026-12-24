import { Navigate } from "@/shared/nextRouterHooks"

import { useRouteSession } from "@/app/LegacyLayout"
import { paths } from "@/app/paths"
import { SignIn } from "@/features/auth/SignIn"

export const Component = () => {
  const { profile, checkingSession, refreshSession } = useRouteSession()

  return profile ? (
    <Navigate to={paths.competitions} />
  ) : (
    <SignIn checkingSession={checkingSession} refreshSession={refreshSession} />
  )
}
