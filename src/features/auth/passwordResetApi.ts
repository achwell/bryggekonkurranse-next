import { useMutation } from "@tanstack/react-query"

import { confirmPasswordReset, requestPasswordReset } from "@/api/generated"

type RequestResetOptions = Parameters<typeof requestPasswordReset<true>>[0]
type ConfirmResetOptions = Parameters<typeof confirmPasswordReset<true>>[0]

export const useRequestPasswordResetMutation = () =>
  useMutation({ mutationFn: (options: RequestResetOptions) => requestPasswordReset(options) })

export const useConfirmPasswordResetMutation = () =>
  useMutation({ mutationFn: (options: ConfirmResetOptions) => confirmPasswordReset(options) })
