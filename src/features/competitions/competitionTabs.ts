import { t } from "@/i18n/messages"
import type { Profile } from "@/types"

export const competitionTabIds = ["results", "organizing", "judging", "entries"] as const
export type CompetitionTab = (typeof competitionTabIds)[number]
export type CompetitionTabOption = { id: CompetitionTab; label: string }

export const getCompetitionTabs = ({
  canOrganize,
  profile,
  status,
  organizationId,
}: {
  canOrganize: boolean
  profile: Profile
  status?: string
  organizationId?: string | null
}): CompetitionTabOption[] => [
  { id: "results", label: t("results") },
  ...(canOrganize ? [{ id: "organizing" as const, label: t("judgingPlan") }] : []),
  ...((profile.roles.includes("MASTER") ||
    (profile.organizations ?? []).find((org) => org.id === organizationId)?.roles.includes("JUDGE")) &&
  status !== "ARCHIVED" &&
  status !== "COMPLETED"
    ? [{ id: "judging" as const, label: t("judge") }]
    : []),
  ...(profile.roles.includes("BREWER") ? [{ id: "entries" as const, label: t("myEntries") }] : []),
]
