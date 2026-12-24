import type { FetchBaseQueryError } from "@reduxjs/toolkit/query"
import { useMutation } from "@tanstack/react-query"

import { confirmPasswordReset, requestPasswordReset } from "@/api/generated"
import { authApi, queryError } from "@/features/auth/sessionApi"

type RequestResetOptions = Parameters<typeof requestPasswordReset<true>>[0]
type ConfirmResetOptions = Parameters<typeof confirmPasswordReset<true>>[0]

const runRtk = async <T>(request: () => Promise<T>): Promise<{ data: T } | { error: FetchBaseQueryError }> => {
  try {
    return { data: await request() }
  } catch (failure) {
    return { error: queryError(failure) }
  }
}

export const passwordResetApi = authApi.injectEndpoints({
  endpoints: (build) => ({
    requestPasswordReset: build.mutation<unknown, RequestResetOptions>({
      queryFn: (options) => runRtk(() => requestPasswordReset(options)),
    }),
    confirmPasswordReset: build.mutation<unknown, ConfirmResetOptions>({
      queryFn: (options) => runRtk(() => confirmPasswordReset(options)),
    }),
  }),
})

export const {
  useRequestPasswordResetMutation: useRtkRequestPasswordResetMutation,
  useConfirmPasswordResetMutation: useRtkConfirmPasswordResetMutation,
} = passwordResetApi

export const useRequestPasswordResetMutation = () =>
  useMutation({ mutationFn: (options: RequestResetOptions) => requestPasswordReset(options) })

export const useConfirmPasswordResetMutation = () =>
  useMutation({ mutationFn: (options: ConfirmResetOptions) => confirmPasswordReset(options) })
