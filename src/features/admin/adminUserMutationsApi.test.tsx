import { QueryClientProvider } from "@tanstack/react-query"
import { cleanup, renderHook } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  createUser,
  deleteUser,
  setJudgeActive,
  setOrganizationMembership,
  setUserLocked,
  updateUser,
} from "@/api/client"
import { createQueryClient } from "@/app/queryClient"

import {
  adminUserMutationsApi,
  useCreateAdminUserMutation,
  useDeleteAdminUserMutation,
  useSetAdminJudgeActiveMutation,
  useSetAdminOrganizationMembershipMutation,
  useSetAdminUserLockedMutation,
  useUpdateAdminUserMutation,
} from "./adminUserMutationsApi"

vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/client")>()
  return {
    ...actual,
    createUser: vi.fn(),
    deleteUser: vi.fn(),
    setJudgeActive: vi.fn(),
    setOrganizationMembership: vi.fn(),
    setUserLocked: vi.fn(),
    updateUser: vi.fn(),
  }
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const createWrapper = () => {
  const queryClient = createQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { wrapper }
}

describe("administrator user TanStack mutations", () => {
  beforeEach(() => {
    vi.mocked(createUser)
      .mockReset()
      .mockResolvedValue({} as never)
    vi.mocked(deleteUser)
      .mockReset()
      .mockResolvedValue({} as never)
    vi.mocked(setJudgeActive)
      .mockReset()
      .mockResolvedValue({} as never)
    vi.mocked(setOrganizationMembership)
      .mockReset()
      .mockResolvedValue({} as never)
    vi.mocked(setUserLocked)
      .mockReset()
      .mockResolvedValue({} as never)
    vi.mocked(updateUser)
      .mockReset()
      .mockResolvedValue({} as never)
  })

  it("creates, updates, and deletes users through TanStack mutations", async () => {
    const { wrapper } = createWrapper()
    const { result } = renderHook(
      () => ({
        create: useCreateAdminUserMutation(),
        update: useUpdateAdminUserMutation(),
        remove: useDeleteAdminUserMutation(),
      }),
      { wrapper },
    )
    const createOptions = {
      body: { password: "password", profile: { email: "a@example.com" } },
      throwOnError: true,
    } as never
    const updateOptions = { path: { id: "user-1" }, body: { roles: ["BREWER"] }, throwOnError: true } as never
    const deleteOptions = { path: { id: "user-1" }, throwOnError: true } as never

    await result.current.create.mutateAsync(createOptions)
    await result.current.update.mutateAsync(updateOptions)
    await result.current.remove.mutateAsync(deleteOptions)

    expect(createUser).toHaveBeenCalledWith(createOptions)
    expect(updateUser).toHaveBeenCalledWith(updateOptions)
    expect(deleteUser).toHaveBeenCalledWith(deleteOptions)
  })

  it("updates membership, lock, and judge status and keeps RTK endpoints registered", async () => {
    const { wrapper } = createWrapper()
    const { result } = renderHook(
      () => ({
        membership: useSetAdminOrganizationMembershipMutation(),
        lock: useSetAdminUserLockedMutation(),
        judgeActive: useSetAdminJudgeActiveMutation(),
      }),
      { wrapper },
    )
    const membership = { organizationId: "org-1", userId: "user-1", roles: ["JUDGE" as const], member: true }
    const lock = { id: "user-1", locked: true }
    const active = { path: { id: "user-1" }, body: { active: true }, throwOnError: true as const }

    await result.current.membership.mutateAsync(membership)
    await result.current.lock.mutateAsync(lock)
    await result.current.judgeActive.mutateAsync(active)

    expect(setOrganizationMembership).toHaveBeenCalledWith("org-1", "user-1", ["JUDGE"], true)
    expect(setUserLocked).toHaveBeenCalledWith("user-1", true)
    expect(setJudgeActive).toHaveBeenCalledWith(active)
    expect(adminUserMutationsApi.endpoints.createAdminUser).toBeDefined()
    expect(adminUserMutationsApi.endpoints.updateAdminUser).toBeDefined()
    expect(adminUserMutationsApi.endpoints.deleteAdminUser).toBeDefined()
    expect(adminUserMutationsApi.endpoints.setAdminOrganizationMembership).toBeDefined()
    expect(adminUserMutationsApi.endpoints.setAdminUserLocked).toBeDefined()
    expect(adminUserMutationsApi.endpoints.setAdminJudgeActive).toBeDefined()
  })
})
