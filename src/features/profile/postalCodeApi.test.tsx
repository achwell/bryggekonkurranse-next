import { QueryClientProvider } from "@tanstack/react-query"
import { cleanup, renderHook, waitFor } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { createQueryClient } from "@/app/queryClient"

import { postalCodeApi, postalCodeQueryKey, usePostalCodeLookupQuery } from "./postalCodeApi"

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const createWrapper = () => {
  const queryClient = createQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { queryClient, wrapper }
}

describe("postal code TanStack query", () => {
  it("looks up a complete Norwegian postal code and caches the normalized city", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: { zipCode: "0150", city: "OSLO" } }),
    })
    vi.stubGlobal("fetch", fetchMock)
    const { queryClient, wrapper } = createWrapper()
    const { result } = renderHook(() => usePostalCodeLookupQuery("0150"), { wrapper })

    await waitFor(() => expect(result.current.data).toBe("Oslo"))
    expect(fetchMock).toHaveBeenCalledWith("https://webapi.no/api/v1/zipcode/0150", { signal: expect.any(AbortSignal) })
    expect(queryClient.getQueryData(postalCodeQueryKey("0150"))).toBe("Oslo")
  })

  it("does not request incomplete or disabled postal codes and ignores mismatched responses", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: { zipCode: "9999", city: "Bergen" } }),
    })
    vi.stubGlobal("fetch", fetchMock)
    const { wrapper } = createWrapper()
    const incomplete = renderHook(() => usePostalCodeLookupQuery("123"), { wrapper })
    const disabled = renderHook(() => usePostalCodeLookupQuery("0123", false), { wrapper })
    expect(incomplete.result.current.fetchStatus).toBe("idle")
    expect(disabled.result.current.fetchStatus).toBe("idle")
    expect(fetchMock).not.toHaveBeenCalled()

    const mismatched = renderHook(() => usePostalCodeLookupQuery("0123"), { wrapper })
    await waitFor(() => expect(mismatched.result.current.data).toBeNull())
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})

describe("RTK postal code endpoint during migration", () => {
  it("keeps the parallel RTK Query endpoint registered", () => {
    expect(postalCodeApi.endpoints.postalCodeCity).toBeDefined()
  })
})
