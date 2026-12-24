import { QueryClientProvider } from "@tanstack/react-query"
import { cleanup, renderHook } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { confirmPasswordReset, requestPasswordReset } from "@/api/generated"
import { createQueryClient } from "@/app/queryClient"

import { passwordResetApi, useConfirmPasswordResetMutation, useRequestPasswordResetMutation } from "./passwordResetApi"

vi.mock("@/api/generated", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/generated")>()
  return { ...actual, confirmPasswordReset: vi.fn(), requestPasswordReset: vi.fn() }
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const createWrapper = () => {
  const queryClient = createQueryClient()
  return {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  }
}

describe("password reset TanStack mutations", () => {
  beforeEach(() => {
    vi.mocked(requestPasswordReset)
      .mockReset()
      .mockResolvedValue({ data: undefined } as never)
    vi.mocked(confirmPasswordReset)
      .mockReset()
      .mockResolvedValue({ data: undefined } as never)
  })

  it("requests a password reset and retains the parallel RTK endpoint", async () => {
    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useRequestPasswordResetMutation(), { wrapper })
    const options = { body: { email: "person@example.com" }, throwOnError: true } as const

    await result.current.mutateAsync(options)

    expect(requestPasswordReset).toHaveBeenCalledWith(options)
    expect(passwordResetApi.endpoints.requestPasswordReset).toBeDefined()
  })

  it("confirms a password reset and retains the parallel RTK endpoint", async () => {
    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useConfirmPasswordResetMutation(), { wrapper })
    const options = { body: { token: "reset-token", password: "new-secret" }, throwOnError: true } as const

    await result.current.mutateAsync(options)

    expect(confirmPasswordReset).toHaveBeenCalledWith(options)
    expect(passwordResetApi.endpoints.confirmPasswordReset).toBeDefined()
  })
})
