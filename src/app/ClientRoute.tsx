"use client"
import dynamic from "next/dynamic"
const routeComponents = {
  HomeRoute: () => import("@/app/routes/HomeRoute").then((m) => m.Component),
  LoginRoute: () => import("@/app/routes/LoginRoute").then((m) => m.Component),
  PasswordResetRoute: () => import("@/app/routes/PasswordResetRoute").then((m) => m.Component),
  RegistrationRoute: () => import("@/app/routes/RegistrationRoute").then((m) => m.Component),
  AccountRoute: () => import("@/app/routes/AccountRoute").then((m) => m.Component),
  CompetitionsRoute: () => import("@/app/routes/CompetitionsRoute").then((m) => m.Component),
  StyleGuidelinesRoute: () => import("@/app/routes/StyleGuidelinesRoute").then((m) => m.Component),
  AdminUsersRoute: () => import("@/app/routes/AdminUsersRoute").then((m) => m.Component),
  AdminOrganizationsRoute: () => import("@/app/routes/AdminOrganizationsRoute").then((m) => m.Component),
  Unauthorized: () => import("@/app/routes/HttpStatusRoutes").then((m) => m.Unauthorized),
  Forbidden: () => import("@/app/routes/HttpStatusRoutes").then((m) => m.Forbidden),
  NotFound: () => import("@/app/routes/NotFound").then((m) => m.NotFound),
} as const
export type RouteName = keyof typeof routeComponents
export function ClientRoute({ name }: { name: RouteName }) {
  const Page = dynamic(routeComponents[name], { ssr: false, loading: () => <output className="block">Laster…</output> })
  return <Page />
}
