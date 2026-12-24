import type { CompetitionDetails, Profile } from "@/types"

import { resolveCompetitionPageView, type CompetitionPageView } from "./competitionPageView"

export const filterJudgeAssignmentCompetitions = (competitions: CompetitionDetails[], assignmentIds?: string[]) =>
  competitions.filter(({ id }) => assignmentIds?.includes(id))

export type CompetitionPageModel =
  | { status: "loading"; refetch: () => unknown; profile: Profile; refreshSession: () => Promise<void> }
  | { status: "error"; refetch: () => unknown; profile: Profile; refreshSession: () => Promise<void> }
  | {
      status: "ready"
      refetch: () => unknown
      profile: Profile
      refreshSession: () => Promise<void>
      competitions: CompetitionDetails[]
      totalItems: number
      page: number
      totalPages: number
      view: CompetitionPageView
      ownEntryIds?: string[]
      ownEntriesLoading: boolean
    }

export const createCompetitionPageModel = ({
  isLoading,
  isError,
  competitions,
  requestedId,
  totalItems = competitions?.length ?? 0,
  page = 0,
  totalPages = 1,
  ownEntryIds,
  ownEntriesLoading,
  refetch,
  profile,
  refreshSession,
}: {
  isLoading: boolean
  isError: boolean
  competitions?: CompetitionDetails[]
  requestedId: string | null
  totalItems?: number
  page?: number
  totalPages?: number
  ownEntryIds?: string[]
  ownEntriesLoading: boolean
  refetch: () => unknown
  profile: Profile
  refreshSession: () => Promise<void>
}): CompetitionPageModel => {
  const context = { refetch, profile, refreshSession }
  if (isLoading) return { ...context, status: "loading" }
  if (isError || !competitions) return { ...context, status: "error" }

  return {
    ...context,
    status: "ready",
    competitions,
    totalItems,
    page,
    totalPages,
    view: resolveCompetitionPageView(competitions, requestedId),
    ownEntryIds,
    ownEntriesLoading,
  }
}
