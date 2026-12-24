import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { ApiRequestError, login, logout, profile, register, registerOrganization } from "@/api/client"
import type { Profile } from "@/types"

export const profileQueryKey = ["session", "profile"] as const

export const useProfileQuery = () =>
  useQuery({
    queryKey: profileQueryKey,
    queryFn: async ({ signal }): Promise<Profile | null> => {
      try {
        return (await profile({ cache: "no-store", signal, throwOnError: true })).data
      } catch (failure) {
        if (failure instanceof ApiRequestError && failure.status === 401) return null
        throw failure
      }
    },
  })

export const useLogoutMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      await logout({ throwOnError: true })
      return null
    },
    onSuccess: () => queryClient.setQueryData(profileQueryKey, null),
  })
}

export const useLoginMutation = () =>
  useMutation({
    mutationFn: (options: Parameters<typeof login<true>>[0]) => login(options),
  })

export const useRegisterAccountMutation = () =>
  useMutation({
    mutationFn: (options: Parameters<typeof register<true>>[0]) => register(options),
  })

export const useRegisterOrganizationMutation = () =>
  useMutation({
    mutationFn: (options: Parameters<typeof registerOrganization<true>>[0]) => registerOrganization(options),
  })
