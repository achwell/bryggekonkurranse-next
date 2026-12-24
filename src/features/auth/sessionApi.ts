import type { FetchBaseQueryError } from "@reduxjs/toolkit/query"
import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { ApiRequestError, login, logout, profile, register, registerOrganization } from "@/api/client"
import { t } from "@/i18n/messages"
import type { Profile } from "@/types"

export const queryError = (failure: unknown): FetchBaseQueryError => {
  if (failure instanceof ApiRequestError) {
    return { status: failure.status, data: null }
  }
  return { status: "FETCH_ERROR", error: t("couldNotReachTheApi") }
}

export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: fakeBaseQuery<FetchBaseQueryError>(),
  tagTypes: [
    "Session",
    "Competitions",
    "BeerEntries",
    "JudgingWorkspace",
    "JudgeAssignments",
    "CompetitionRanking",
    "Organizations",
    "AdminUsers",
  ],
  endpoints: (build) => ({
    registerAccount: build.mutation<unknown, Parameters<typeof register<true>>[0]>({
      queryFn: async (options) => {
        try {
          return { data: await register(options) }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
    }),
    registerOrganization: build.mutation<unknown, Parameters<typeof registerOrganization<true>>[0]>({
      queryFn: async (options) => {
        try {
          return { data: await registerOrganization(options) }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
    }),
    login: build.mutation<unknown, Parameters<typeof login<true>>[0]>({
      queryFn: async (options) => {
        try {
          return { data: await login(options) }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
      invalidatesTags: ["Session"],
    }),
    profile: build.query<Profile | null, void>({
      queryFn: async (_arg, { signal }) => {
        try {
          const { data } = await profile({ cache: "no-store", signal, throwOnError: true })
          return { data }
        } catch (failure) {
          const error = queryError(failure)
          return error.status === 401 ? { data: null } : { error }
        }
      },
      providesTags: ["Session"],
    }),
    logout: build.mutation<null, void>({
      queryFn: async (_arg, { signal }) => {
        try {
          await logout({ signal, throwOnError: true })
          return { data: null }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
      invalidatesTags: (_data, error) => (error ? [] : ["Session"]),
    }),
  }),
})

export const {
  useProfileQuery: useRtkProfileQuery,
  useLogoutMutation: useRtkLogoutMutation,
  useLoginMutation: useRtkLoginMutation,
  useRegisterAccountMutation: useRtkRegisterAccountMutation,
  useRegisterOrganizationMutation: useRtkRegisterOrganizationMutation,
} = authApi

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
