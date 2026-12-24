"use client"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback, useEffect } from "react"

const stateKey = "nextNavigationState"
export function useNavigate() {
  const router = useRouter()
  return useCallback((href: string, options?: { replace?: boolean; state?: unknown; preventScrollReset?: boolean }) => {
    if (options?.state !== undefined) sessionStorage.setItem(stateKey, JSON.stringify(options.state))
    if (options?.replace) router.replace(href)
    else router.push(href)
  }, [router])
}
export function useLocation() {
  const pathname = usePathname()
  const params = useSearchParams()
  const state = typeof window === "undefined" ? null : (() => { try { return JSON.parse(sessionStorage.getItem(stateKey) ?? "null") } catch { return null } })()
  return { pathname, search: params.size ? `?${params.toString()}` : "", hash: typeof window === "undefined" ? "" : window.location.hash, state }
}
export function Navigate({ to, replace = false }: { to: string; replace?: boolean }) {
  const navigate = useNavigate()
  useEffect(() => { navigate(to, { replace }) }, [navigate, replace, to])
  return null
}
export { useSearchParams }
