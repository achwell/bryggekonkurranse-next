import { QueryClientProvider } from "@tanstack/react-query"
import { cleanup, renderHook, waitFor } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { client } from "@/api/generated/client.gen"
import { createQueryClient } from "@/app/queryClient"

import {
  adminUsersApi,
  adminUsersQueryKeys,
  invalidateAdminUsersQueries,
  useAdminUsersPageQuery,
} from "./adminUsersApi"

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const createWrapper = () => {
  const queryClient = createQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { queryClient, wrapper }
}

describe("administrator user TanStack query", () => {
  it("loads users with page, search, role, and sort parameters in its cache key and request", async () => {
    const data = { items: [], page: 2, size: 25, totalItems: 0, totalPages: 4 }
    const get = vi.spyOn(client, "get").mockResolvedValue({ data } as never)
    const params = {
      page: 2,
      size: 25,
      search: "hops",
      roles: "JUDGE,ADMIN",
      sort: "email" as const,
      direction: "desc" as const,
    }
    const { queryClient, wrapper } = createWrapper()
    const { result } = renderHook(() => useAdminUsersPageQuery(params), { wrapper })

    await waitFor(() => expect(result.current.data).toEqual(data))
    expect(queryClient.getQueryData(adminUsersQueryKeys.page(params))).toEqual(data)
    expect(get.mock.calls[0]?.[0]).toEqual(
      expect.objectContaining({
        url: "/api/v1/admin/users/page?page=2&size=25&search=hops&roles=JUDGE%2CADMIN&sort=email&direction=desc",
        cache: "no-store",
      }),
    )
  })

  it("does not request until enabled and invalidates active filtered pages after user changes", async () => {
    const get = vi.spyOn(client, "get").mockResolvedValue({
      data: { items: [], page: 0, size: 10, totalItems: 0, totalPages: 0 },
    } as never)
    const params = { page: 0, size: 10, search: "", roles: "", sort: "displayName" as const, direction: "asc" as const }
    const { queryClient, wrapper } = createWrapper()
    const { result, rerender } = renderHook(({ enabled }) => useAdminUsersPageQuery(params, enabled), {
      initialProps: { enabled: false },
      wrapper,
    })
    expect(result.current.fetchStatus).toBe("idle")
    expect(get).not.toHaveBeenCalled()
    rerender({ enabled: true })
    await waitFor(() => expect(result.current.data).toBeDefined())

    await invalidateAdminUsersQueries(queryClient)

    await waitFor(() => expect(get).toHaveBeenCalledTimes(2))
  })
})

describe("RTK administrator user endpoint during migration", () => {
  it("keeps the RTK Query page endpoint registered", () => {
    expect(adminUsersApi.endpoints.adminUsersPage).toBeDefined()
  })
})
