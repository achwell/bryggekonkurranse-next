import { QueryClientProvider } from "@tanstack/react-query"
import { act, renderHook, waitFor } from "@testing-library/react"
import type { ReactNode } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { ApiRequestError, login, logout, profile, register, registerOrganization } from "@/api/client"
import { createQueryClient } from "@/app/queryClient"
import {
  authApi,
  profileQueryKey,
  useLoginMutation,
  useLogoutMutation,
  useProfileQuery,
  useRegisterAccountMutation,
  useRegisterOrganizationMutation,
} from "@/features/auth/sessionApi"
import type { Profile } from "@/types"

vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/client")>()
  return {
    ...actual,
    login: vi.fn(),
    logout: vi.fn(),
    profile: vi.fn(),
    register: vi.fn(),
    registerOrganization: vi.fn(),
  }
})

const profileData: Profile = {
  id: "user-1",
  name: "Test User",
  roles: [],
  organizations: [],
  profileComplete: true,
  profile: {
    first_name: "Test",
    middle_name: null,
    last_name: "User",
    address: "",
    zip: "0000",
    city: "Testby",
    phone: "+4712345678",
    email: "test@example.com",
    brewery_name: null,
    judge_qualifications: [],
  },
  pictureSource: "NONE",
  customPictureAvailable: false,
  judgeQualifications: [],
}

const createWrapper = () => {
  const queryClient = createQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { queryClient, wrapper }
}

describe("session queries", () => {
  beforeEach(() => {
    vi.mocked(profile).mockReset()
    vi.mocked(logout).mockReset()
    vi.mocked(login).mockReset()
    vi.mocked(register).mockReset()
    vi.mocked(registerOrganization).mockReset()
  })

  it("returns null when the profile endpoint reports an unauthenticated session", async () => {
    vi.mocked(profile).mockRejectedValue(new ApiRequestError(401, "Unauthenticated"))
    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useProfileQuery(), { wrapper })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data).toBeNull()
    expect(result.current.isError).toBe(false)
  })

  it("submits credentials through TanStack and keeps the RTK login mutation available", async () => {
    vi.mocked(login).mockResolvedValue({ data: undefined } as never)
    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useLoginMutation(), { wrapper })
    const options = { body: { email: "person@example.com", password: "secret" }, throwOnError: true } as const

    await result.current.mutateAsync(options)

    expect(login).toHaveBeenCalledWith(options)
    expect(authApi.endpoints.login).toBeDefined()
  })

  it("registers an account through TanStack and keeps RTK parallel", async () => {
    vi.mocked(register).mockResolvedValue({ data: undefined } as never)
    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useRegisterAccountMutation(), { wrapper })
    const options = {
      body: { profile: { email: "person@example.com" }, password: "secret" },
      throwOnError: true,
    } as never

    await result.current.mutateAsync(options)

    expect(register).toHaveBeenCalledWith(options)
    expect(authApi.endpoints.registerAccount).toBeDefined()
  })

  it("registers an organization through TanStack and keeps RTK parallel", async () => {
    vi.mocked(registerOrganization).mockResolvedValue({ data: undefined } as never)
    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useRegisterOrganizationMutation(), { wrapper })
    const options = {
      body: {
        account: { profile: { email: "person@example.com" }, password: "secret" },
        organization: { name: "Test Brewery", organizationNumber: "123456789", logoDataUrl: null },
      },
      throwOnError: true,
    } as never

    await result.current.mutateAsync(options)

    expect(registerOrganization).toHaveBeenCalledWith(options)
    expect(authApi.endpoints.registerOrganization).toBeDefined()
  })

  it("preserves non-401 profile failures for the layout retry UI", async () => {
    const failure = new ApiRequestError(503, "Unavailable")
    vi.mocked(profile).mockRejectedValue(failure)
    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useProfileQuery(), { wrapper })

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(result.current.error).toBe(failure)
  })

  it("updates the profile cache to signed-out after a successful logout", async () => {
    vi.mocked(profile).mockResolvedValue({ data: profileData } as Awaited<ReturnType<typeof profile>>)
    vi.mocked(logout).mockResolvedValue({ data: undefined } as unknown as Awaited<ReturnType<typeof logout>>)
    const { queryClient, wrapper } = createWrapper()
    const { result } = renderHook(() => ({ profile: useProfileQuery(), logout: useLogoutMutation() }), { wrapper })

    await waitFor(() => expect(result.current.profile.data).toEqual(profileData))
    await act(async () => {
      await result.current.logout.mutateAsync()
    })

    expect(logout).toHaveBeenCalledOnce()
    expect(queryClient.getQueryData(profileQueryKey)).toBeNull()
    await waitFor(() => expect(result.current.profile.data).toBeNull())
  })

  it("keeps the signed-in profile and exposes an error when logout fails", async () => {
    const failure = new ApiRequestError(503, "Unavailable")
    vi.mocked(profile).mockResolvedValue({ data: profileData } as Awaited<ReturnType<typeof profile>>)
    vi.mocked(logout).mockRejectedValue(failure)
    const { queryClient, wrapper } = createWrapper()
    const { result } = renderHook(() => ({ profile: useProfileQuery(), logout: useLogoutMutation() }), { wrapper })

    await waitFor(() => expect(result.current.profile.data).toEqual(profileData))
    await act(async () => {
      await expect(result.current.logout.mutateAsync()).rejects.toBe(failure)
    })

    await waitFor(() => expect(result.current.logout.isError).toBe(true))
    expect(queryClient.getQueryData(profileQueryKey)).toEqual(profileData)
  })
})

describe("RTK session endpoints during migration", () => {
  it("keeps the existing RTK Query endpoints registered", () => {
    expect(authApi.endpoints.profile).toBeDefined()
    expect(authApi.endpoints.logout).toBeDefined()
    expect(authApi.endpoints.login).toBeDefined()
    expect(authApi.endpoints.registerAccount).toBeDefined()
    expect(authApi.endpoints.registerOrganization).toBeDefined()
  })
})
