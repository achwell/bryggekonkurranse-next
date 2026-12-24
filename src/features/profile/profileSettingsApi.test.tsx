import { QueryClientProvider } from "@tanstack/react-query"
import { cleanup, renderHook, waitFor } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { choosePicture, updateProfile, uploadPicture } from "@/api/client"
import { createQueryClient } from "@/app/queryClient"
import { profileQueryKey } from "@/features/auth/sessionApi"

import {
  profileSettingsApi,
  useChooseProfilePictureMutation,
  useUpdateProfileMutation,
  useUploadProfilePictureMutation,
} from "./profileSettingsApi"

vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/client")>()
  return {
    ...actual,
    choosePicture: vi.fn(),
    updateProfile: vi.fn(),
    uploadPicture: vi.fn(),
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
  return { queryClient, wrapper }
}

describe("profile settings TanStack mutations", () => {
  beforeEach(() => {
    vi.mocked(choosePicture).mockReset()
    vi.mocked(updateProfile).mockReset()
    vi.mocked(uploadPicture).mockReset()
  })

  it("saves profile details and invalidates the cached session profile", async () => {
    vi.mocked(updateProfile).mockResolvedValue({} as never)
    const { queryClient, wrapper } = createWrapper()
    const invalidate = vi.spyOn(queryClient, "invalidateQueries")
    const { result } = renderHook(() => useUpdateProfileMutation(), { wrapper })
    const options = { body: { first_name: "Ada" }, throwOnError: true } as never

    await result.current.mutateAsync(options)

    expect(updateProfile).toHaveBeenCalledWith(options)
    expect(invalidate).toHaveBeenCalledWith({ queryKey: profileQueryKey })
  })

  it("uploads or selects a picture and invalidates profile data after either change", async () => {
    vi.mocked(uploadPicture).mockResolvedValue({} as never)
    vi.mocked(choosePicture).mockResolvedValue({} as never)
    const { queryClient, wrapper } = createWrapper()
    const invalidate = vi.spyOn(queryClient, "invalidateQueries")
    const { result } = renderHook(
      () => ({ upload: useUploadProfilePictureMutation(), choose: useChooseProfilePictureMutation() }),
      { wrapper },
    )
    const uploadOptions = { body: { file: new File(["png"], "picture.png") }, throwOnError: true } as never
    const chooseOptions = { body: { source: "CUSTOM" }, throwOnError: true } as never

    await result.current.upload.mutateAsync(uploadOptions)
    await waitFor(() => expect(invalidate).toHaveBeenCalledTimes(1))
    await result.current.choose.mutateAsync(chooseOptions)

    expect(uploadPicture).toHaveBeenCalledWith(uploadOptions)
    expect(choosePicture).toHaveBeenCalledWith(chooseOptions)
    expect(invalidate).toHaveBeenCalledTimes(2)
    expect(invalidate).toHaveBeenNthCalledWith(1, { queryKey: profileQueryKey })
    expect(invalidate).toHaveBeenNthCalledWith(2, { queryKey: profileQueryKey })
  })
})

describe("RTK profile settings endpoints during migration", () => {
  it("keeps the parallel RTK Query mutation endpoints registered", () => {
    expect(profileSettingsApi.endpoints.updateProfile).toBeDefined()
    expect(profileSettingsApi.endpoints.uploadProfilePicture).toBeDefined()
    expect(profileSettingsApi.endpoints.chooseProfilePicture).toBeDefined()
  })
})
