import { QueryClientProvider } from "@tanstack/react-query"
import { cleanup, renderHook, waitFor } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  createOrganization,
  deleteOrganization,
  listOrganizations,
  setOrganizationLocked,
  updateOrganization,
} from "@/api/client"
import { createQueryClient } from "@/app/queryClient"

import {
  organizationsApi,
  organizationsQueryKey,
  useCreateOrganizationMutation,
  useDeleteOrganizationMutation,
  useOrganizationsQuery,
  useSetOrganizationLockedMutation,
  useUpdateOrganizationMutation,
} from "./organizationsApi"

vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/client")>()
  return {
    ...actual,
    createOrganization: vi.fn(),
    deleteOrganization: vi.fn(),
    listOrganizations: vi.fn(),
    setOrganizationLocked: vi.fn(),
    updateOrganization: vi.fn(),
  }
})

afterEach(() => cleanup())

const createWrapper = () => {
  const queryClient = createQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { queryClient, wrapper }
}

describe("organization TanStack query", () => {
  beforeEach(() => vi.mocked(listOrganizations).mockReset())

  it("loads organization administration data and caches it under the feature key", async () => {
    const organizations = [
      {
        id: "organization-1",
        name: "Bryggelaget",
        organizationNumber: "123456789",
        logoDataUrl: null,
        locked: false,
      },
    ]
    vi.mocked(listOrganizations).mockResolvedValue(organizations)
    const { queryClient, wrapper } = createWrapper()
    const { result } = renderHook(() => useOrganizationsQuery(), { wrapper })

    await waitFor(() => expect(result.current.data).toEqual(organizations))
    expect(queryClient.getQueryData(organizationsQueryKey)).toEqual(organizations)
    expect(listOrganizations).toHaveBeenCalledWith(expect.any(AbortSignal))
  })

  it("refetches active organization data after invalidation", async () => {
    vi.mocked(listOrganizations).mockResolvedValue([])
    const { queryClient, wrapper } = createWrapper()
    const { result } = renderHook(() => useOrganizationsQuery(), { wrapper })
    await waitFor(() => expect(result.current.data).toEqual([]))

    await queryClient.invalidateQueries({ queryKey: organizationsQueryKey })

    await waitFor(() => expect(listOrganizations).toHaveBeenCalledTimes(2))
  })
})

describe("RTK organization endpoint during migration", () => {
  it("keeps organization reads and mutations registered in RTK Query", () => {
    expect(organizationsApi.endpoints.organizations).toBeDefined()
    expect(organizationsApi.endpoints.createOrganization).toBeDefined()
    expect(organizationsApi.endpoints.updateOrganization).toBeDefined()
    expect(organizationsApi.endpoints.setOrganizationLocked).toBeDefined()
    expect(organizationsApi.endpoints.deleteOrganization).toBeDefined()
  })
})

describe("organization TanStack mutations", () => {
  beforeEach(() => {
    vi.mocked(createOrganization)
      .mockReset()
      .mockResolvedValue({} as never)
    vi.mocked(deleteOrganization)
      .mockReset()
      .mockResolvedValue({} as never)
    vi.mocked(setOrganizationLocked)
      .mockReset()
      .mockResolvedValue({} as never)
    vi.mocked(updateOrganization)
      .mockReset()
      .mockResolvedValue({} as never)
  })

  it("creates, updates, locks, and deletes organizations through TanStack mutations", async () => {
    const { wrapper } = createWrapper()
    const { result } = renderHook(
      () => ({
        create: useCreateOrganizationMutation(),
        update: useUpdateOrganizationMutation(),
        lock: useSetOrganizationLockedMutation(),
        remove: useDeleteOrganizationMutation(),
      }),
      { wrapper },
    )
    const write = { name: "Club", organizationNumber: "123456789", logoDataUrl: null }
    await result.current.create.mutateAsync(write)
    await result.current.update.mutateAsync({ id: "organization-1", ...write })
    await result.current.lock.mutateAsync({ id: "organization-1", locked: true })
    await result.current.remove.mutateAsync("organization-1")

    expect(createOrganization).toHaveBeenCalledWith("Club", "123456789", null)
    expect(updateOrganization).toHaveBeenCalledWith("organization-1", "Club", "123456789", null)
    expect(setOrganizationLocked).toHaveBeenCalledWith("organization-1", true)
    expect(deleteOrganization).toHaveBeenCalledWith("organization-1")
  })
})
