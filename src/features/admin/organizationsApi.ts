import { useMutation, useQuery, type QueryClient } from "@tanstack/react-query"

import {
  createOrganization,
  deleteOrganization,
  listOrganizations,
  setOrganizationLocked,
  updateOrganization,
} from "@/api/client"

type OrganizationWrite = { name: string; organizationNumber: string; logoDataUrl: string | null }
type OrganizationLock = { id: string; locked: boolean }
type OrganizationUpdate = OrganizationWrite & { id: string }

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
