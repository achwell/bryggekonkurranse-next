import { useState } from "react"

import { t } from "@/i18n/messages"
import { useNextSearchParams as useSearchParams } from "@/shared/useNextSearchParams"
import type { Profile } from "@/types"

import { CompetitionPageContainer } from "./CompetitionPageContainer"
import { filterJudgeAssignmentCompetitions } from "./competitionPageModel"
import { useJudgeAssignmentCompetitionIdsQuery } from "./competitionsApi"
import { useCompetitionPage } from "./useCompetitionPage"
export const Competitions = ({
  profile,
  refreshSession,
}: {
  profile: Profile
  refreshSession: () => Promise<void>
}) => {
  const [notice, setNotice] = useState("")
  const [searchParams] = useSearchParams()
  const model = useCompetitionPage(profile, refreshSession)
  const judgeAssignmentIds = useJudgeAssignmentCompetitionIdsQuery(
    Boolean(searchParams.get("mobil")?.includes("dommer")),
  )
  const visibleModel =
    searchParams.get("mobil") === "dommer" && model.status === "ready"
      ? { ...model, competitions: filterJudgeAssignmentCompetitions(model.competitions, judgeAssignmentIds.data) }
      : model

  return (
    <>
      <h1 className="hidden sm:block">{t("competitions")}</h1>
      {notice && <output className="notice mb-3 block">{notice}</output>}
      <CompetitionPageContainer model={visibleModel} onNotice={setNotice} />
    </>
  )
}
