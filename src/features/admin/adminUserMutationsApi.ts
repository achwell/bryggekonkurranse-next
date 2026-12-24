import { useMutation } from "@tanstack/react-query"

import {
  createUser,
  deleteUser,
  setJudgeActive,
  setOrganizationMembership,
  setUserLocked,
  updateUser,
} from "@/api/client"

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
