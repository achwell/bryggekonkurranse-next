import type { FetchBaseQueryError } from "@reduxjs/toolkit/query"
import { useMutation } from "@tanstack/react-query"

import {
  createUser,
  deleteUser,
  setJudgeActive,
  setOrganizationMembership,
  setUserLocked,
  updateUser,
} from "@/api/client"
import { authApi, queryError } from "@/features/auth/sessionApi"

type CreateUserOptions = Parameters<typeof createUser<true>>[0]
type UpdateUserOptions = Parameters<typeof updateUser<true>>[0]
type DeleteUserOptions = Parameters<typeof deleteUser<true>>[0]
type JudgeActiveOptions = Parameters<typeof setJudgeActive>[0]
type MembershipOptions = {
  organizationId: string
  userId: string
  roles: Array<"ADMIN" | "ORGANIZER" | "JUDGE">
  member: boolean
}
type UserLockOptions = { id: string; locked: boolean }

const runRtk = async <T>(request: () => Promise<T>): Promise<{ data: T } | { error: FetchBaseQueryError }> => {
  try {
    return { data: await request() }
  } catch (failure) {
    return { error: queryError(failure) }
  }
}

const userTags = ["AdminUsers", "Session"] as const

export const adminUserMutationsApi = authApi.injectEndpoints({
  endpoints: (build) => ({
    createAdminUser: build.mutation<unknown, CreateUserOptions>({
      queryFn: (options) => runRtk(() => createUser(options)),
      invalidatesTags: (_data, error) => (error ? [] : [...userTags]),
    }),
    updateAdminUser: build.mutation<unknown, UpdateUserOptions>({
      queryFn: (options) => runRtk(() => updateUser(options)),
      invalidatesTags: (_data, error) => (error ? [] : [...userTags]),
    }),
    deleteAdminUser: build.mutation<unknown, DeleteUserOptions>({
      queryFn: (options) => runRtk(() => deleteUser(options)),
      invalidatesTags: (_data, error) => (error ? [] : [...userTags]),
    }),
    setAdminJudgeActive: build.mutation<unknown, JudgeActiveOptions>({
      queryFn: (options) => runRtk(() => setJudgeActive(options)),
      invalidatesTags: (_data, error) => (error ? [] : [...userTags]),
    }),
    setAdminUserLocked: build.mutation<unknown, UserLockOptions>({
      queryFn: ({ id, locked }) => runRtk(() => setUserLocked(id, locked)),
      invalidatesTags: (_data, error) => (error ? [] : [...userTags]),
    }),
    setAdminOrganizationMembership: build.mutation<unknown, MembershipOptions>({
      queryFn: ({ organizationId, userId, roles, member }) =>
        runRtk(() => setOrganizationMembership(organizationId, userId, roles, member)),
      invalidatesTags: (_data, error) => (error ? [] : [...userTags]),
    }),
  }),
})

export const {
  useCreateAdminUserMutation: useRtkCreateAdminUserMutation,
  useUpdateAdminUserMutation: useRtkUpdateAdminUserMutation,
  useDeleteAdminUserMutation: useRtkDeleteAdminUserMutation,
  useSetAdminJudgeActiveMutation: useRtkSetAdminJudgeActiveMutation,
  useSetAdminUserLockedMutation: useRtkSetAdminUserLockedMutation,
  useSetAdminOrganizationMembershipMutation: useRtkSetAdminOrganizationMembershipMutation,
} = adminUserMutationsApi

export const useCreateAdminUserMutation = () =>
  useMutation<Awaited<ReturnType<typeof createUser<true>>>, Error, CreateUserOptions>({
    mutationFn: (options) => createUser(options),
  })

export const useUpdateAdminUserMutation = () =>
  useMutation<Awaited<ReturnType<typeof updateUser<true>>>, Error, UpdateUserOptions>({
    mutationFn: (options) => updateUser(options),
  })

export const useDeleteAdminUserMutation = () =>
  useMutation<Awaited<ReturnType<typeof deleteUser<true>>>, Error, DeleteUserOptions>({
    mutationFn: (options) => deleteUser(options),
  })

export const useSetAdminJudgeActiveMutation = () =>
  useMutation<Awaited<ReturnType<typeof setJudgeActive>>, Error, JudgeActiveOptions>({
    mutationFn: (options) => setJudgeActive(options),
  })

export const useSetAdminUserLockedMutation = () =>
  useMutation<Awaited<ReturnType<typeof setUserLocked>>, Error, UserLockOptions>({
    mutationFn: ({ id, locked }) => setUserLocked(id, locked),
  })

export const useSetAdminOrganizationMembershipMutation = () =>
  useMutation<Awaited<ReturnType<typeof setOrganizationMembership>>, Error, MembershipOptions>({
    mutationFn: ({ organizationId, userId, roles, member }) =>
      setOrganizationMembership(organizationId, userId, roles, member),
  })
