import { t } from "@/i18n/messages"

export type CompetitionStatus = "PLANNING" | "REGISTRATION" | "JUDGING" | "COMPLETED" | "ARCHIVED"

export const competitionStatusLabel = (status: CompetitionStatus) => {
  switch (status) {
    case "PLANNING":
      return t("competitionStatusPlanning")
    case "REGISTRATION":
      return t("competitionStatusRegistration")
    case "JUDGING":
      return t("competitionStatusJudging")
    case "COMPLETED":
      return t("competitionStatusCompleted")
    case "ARCHIVED":
      return t("competitionStatusArchived")
  }
}
