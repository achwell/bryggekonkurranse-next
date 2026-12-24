import { ApiRequestError } from "@/api/client"
import { useNextSearchParams as useSearchParams } from "@/shared/useNextSearchParams"
import type { Profile } from "@/types"

import { useBeerEntriesQuery } from "./beerEntriesApi"
import { createCompetitionPageModel, type CompetitionPageModel } from "./competitionPageModel"
import { useCompetitionsPageQuery, useCompetitionByIdQuery } from "./competitionsApi"

export type { CompetitionPageModel } from "./competitionPageModel"
export type { CompetitionPageView } from "./competitionPageView"

export const useCompetitionPage = (profile: Profile, refreshSession: () => Promise<void>): CompetitionPageModel => {
  const [search] = useSearchParams()
  const requestedId = search.get("konkurranse")
  const requestedPage = Math.max(0, Number(search.get("side") ?? "1") - 1)
  const [sortColumn, sortDirection] = (search.get("sortering") ?? "name.asc").split(".")
  const stored = typeof localStorage === "undefined" ? null : localStorage.getItem("selectedOrganizationId")
  const organizations = profile.organizations ?? []
  const activeOrganizationId = organizations.some((org) => org.id === stored)
    ? (stored ?? undefined)
    : organizations[0]?.id
  const pageQuery = useCompetitionsPageQuery(
    {
      organizationId: activeOrganizationId,
      page: Number.isSafeInteger(requestedPage) ? requestedPage : 0,
      size: [10, 25, 50, 100].includes(Number(search.get("size"))) ? Number(search.get("size")) : 10,
      archived: search.get("arkiv") === "true",
      search: search.get("sok") ?? "",
      sort: sortColumn === "date" ? "date" : "name",
      direction: sortDirection === "desc" ? "desc" : "asc",
    },
    !requestedId,
  )
  const selectedQuery = useCompetitionByIdQuery(requestedId ?? "", Boolean(requestedId))
  const selected = selectedQuery.data
  const selectedNotFound = selectedQuery.error instanceof ApiRequestError && selectedQuery.error.status === 404
  const competitions = requestedId
    ? selected
      ? [selected]
      : selectedQuery.isLoading || (selectedQuery.isError && !selectedNotFound)
        ? undefined
        : []
    : pageQuery.data?.items
  const query = requestedId ? selectedQuery : pageQuery
  const isBrewer = profile.roles.includes("BREWER")
  const ownEntriesQuery = useBeerEntriesQuery(selected?.id ?? "", Boolean(selected && isBrewer))
  return createCompetitionPageModel({
    isLoading: query.isLoading,
    isError: requestedId ? Boolean(query.isError && !selectedNotFound) : query.isError,
    competitions,
    totalItems: requestedId ? Number(Boolean(selected)) : pageQuery.data?.totalItems,
    page: pageQuery.data?.page ?? 0,
    totalPages: pageQuery.data?.totalPages ?? 0,
    requestedId,
    ownEntryIds: ownEntriesQuery.data?.map(({ id }) => id),
    ownEntriesLoading: Boolean(selected && isBrewer && ownEntriesQuery.isLoading),
    refetch: query.refetch,
    profile,
    refreshSession,
  })
}
