import type { FetchBaseQueryError } from "@reduxjs/toolkit/query"
import { useMutation, useQuery, type QueryClient } from "@tanstack/react-query"

import {
  createOrganization,
  deleteOrganization,
  listOrganizations,
  setOrganizationLocked,
  updateOrganization,
} from "@/api/client"
import { authApi, queryError } from "@/features/auth/sessionApi"

type OrganizationWrite = { name: string; organizationNumber: string; logoDataUrl: string | null }
type OrganizationLock = { id: string; locked: boolean }
type OrganizationUpdate = OrganizationWrite & { id: string }

const organizationsApi = authApi.injectEndpoints({
  endpoints: (build) => ({
    organizations: build.query<Awaited<ReturnType<typeof listOrganizations>>, void>({
      async queryFn(
        _arg,
        { signal },
      ): Promise<{ data: Awaited<ReturnType<typeof listOrganizations>> } | { error: FetchBaseQueryError }> {
        try {
          return { data: await listOrganizations(signal) }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
      providesTags: ["Organizations"],
    }),
    createOrganization: build.mutation<unknown, OrganizationWrite>({
      async queryFn({ name, organizationNumber, logoDataUrl }, { signal }) {
        try {
          return { data: await createOrganization(name, organizationNumber, logoDataUrl, signal) }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
      invalidatesTags: ["Organizations"],
    }),
    updateOrganization: build.mutation<unknown, OrganizationUpdate>({
      async queryFn({ id, name, organizationNumber, logoDataUrl }, { signal }) {
        try {
          return { data: await updateOrganization(id, name, organizationNumber, logoDataUrl, signal) }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
      invalidatesTags: ["Organizations"],
    }),
    setOrganizationLocked: build.mutation<unknown, OrganizationLock>({
      async queryFn({ id, locked }, { signal }) {
        try {
          return { data: await setOrganizationLocked(id, locked, signal) }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
      invalidatesTags: ["Organizations"],
    }),
    deleteOrganization: build.mutation<unknown, string>({
      async queryFn(id, { signal }) {
        try {
          return { data: await deleteOrganization(id, signal) }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
      invalidatesTags: ["Organizations"],
    }),
  }),
})

export const {
  useOrganizationsQuery: useRtkOrganizationsQuery,
  useCreateOrganizationMutation: useRtkCreateOrganizationMutation,
  useUpdateOrganizationMutation: useRtkUpdateOrganizationMutation,
  useSetOrganizationLockedMutation: useRtkSetOrganizationLockedMutation,
  useDeleteOrganizationMutation: useRtkDeleteOrganizationMutation,
} = organizationsApi

export const organizationsQueryKey = ["admin", "organizations"] as const

export const useOrganizationsQuery = () =>
  useQuery({
    queryKey: organizationsQueryKey,
    queryFn: ({ signal }) => listOrganizations(signal),
  })

export const useCreateOrganizationMutation = () =>
  useMutation({
    mutationFn: (input: OrganizationWrite) =>
      createOrganization(input.name, input.organizationNumber, input.logoDataUrl),
  })

export const useUpdateOrganizationMutation = () =>
  useMutation({
    mutationFn: (input: OrganizationUpdate) =>
      updateOrganization(input.id, input.name, input.organizationNumber, input.logoDataUrl),
  })

export const useSetOrganizationLockedMutation = () =>
  useMutation({ mutationFn: (input: OrganizationLock) => setOrganizationLocked(input.id, input.locked) })

export const useDeleteOrganizationMutation = () => useMutation({ mutationFn: (id: string) => deleteOrganization(id) })

export const invalidateOrganizationsQuery = (queryClient: QueryClient) =>
  queryClient.invalidateQueries({ queryKey: organizationsQueryKey })

export const invalidateOrganizations = () => organizationsApi.util.invalidateTags(["Organizations"])

export { organizationsApi }
