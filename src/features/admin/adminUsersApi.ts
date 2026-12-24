import type { FetchBaseQueryError } from "@reduxjs/toolkit/query"
import { useQuery, type QueryClient } from "@tanstack/react-query"

import { client } from "@/api/generated/client.gen"
import { authApi, queryError } from "@/features/auth/sessionApi"
import type { AdminUser, PagedList } from "@/types"

export type AdminUsersPageParams = {
  page: number
  size: number
  search: string
  roles: string
  sort: "displayName" | "email"
  direction: "asc" | "desc"
}

const fetchAdminUsersPage = async (params: AdminUsersPageParams, signal?: AbortSignal) => {
  const query = new URLSearchParams({
    page: String(params.page),
    size: String(params.size),
    search: params.search,
    roles: params.roles,
    sort: params.sort,
    direction: params.direction,
  })
  const response = await client.get({
    url: `/api/v1/admin/users/page?${query}`,
    signal,
    cache: "no-store",
    throwOnError: true,
  })
  return response.data as PagedList<AdminUser>
}

export const adminUsersApi = authApi.injectEndpoints({
  endpoints: (build) => ({
    adminUsersPage: build.query<PagedList<AdminUser>, AdminUsersPageParams>({
      async queryFn(params, { signal }): Promise<{ data: PagedList<AdminUser> } | { error: FetchBaseQueryError }> {
        try {
          return { data: await fetchAdminUsersPage(params, signal) }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
      providesTags: ["AdminUsers"],
    }),
  }),
})

export const { useAdminUsersPageQuery: useRtkAdminUsersPageQuery } = adminUsersApi

export const adminUsersQueryKeys = {
  all: ["admin-users"] as const,
  page: (params: AdminUsersPageParams) => ["admin-users", "page", params] as const,
}

export const useAdminUsersPageQuery = (params: AdminUsersPageParams, enabled = true) =>
  useQuery({
    queryKey: adminUsersQueryKeys.page(params),
    enabled,
    queryFn: ({ signal }) => fetchAdminUsersPage(params, signal),
  })

export const invalidateAdminUsersQueries = (queryClient: QueryClient) =>
  queryClient.invalidateQueries({ queryKey: adminUsersQueryKeys.all })

export const invalidateAdminUsers = () => adminUsersApi.util.invalidateTags(["AdminUsers"])
