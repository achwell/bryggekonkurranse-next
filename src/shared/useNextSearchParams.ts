"use client"
import { useCallback } from "react"
import { usePathname, useSearchParams } from "next/navigation"

export function useNextSearchParams() {
  const params = useSearchParams()
  const pathname = usePathname()
  const setParams = useCallback((next: URLSearchParams, options?: { replace?: boolean; preventScrollReset?: boolean }) => {
    const query = next.toString()
    const url = query ? `${pathname}?${query}` : pathname
    if (options?.replace) window.history.replaceState(null, "", url)
    else window.history.pushState(null, "", url)
  }, [pathname])
  return [params, setParams] as const
}
