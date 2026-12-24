import { t } from "@/i18n/messages"
import { LoadError } from "@/shared/LoadError"

import { CompetitionPageContent } from "./CompetitionPageContent"
import { CompetitionWorkspace, type CompetitionWorkspaceContext } from "./CompetitionWorkspace"
import type { CompetitionPageModel, CompetitionPageView } from "./useCompetitionPage"
import { useCompetitionPageNavigation } from "./useCompetitionPageNavigation"

export const CompetitionPageContainer = ({
  model,
  onNotice,
}: {
  model: CompetitionPageModel
  onNotice: (notice: string) => void
}) => {
  const view: CompetitionPageView = model.status === "ready" ? model.view : { kind: "list" }
  const { listRef, onBack } = useCompetitionPageNavigation(view)

  switch (model.status) {
    case "loading":
      return <output>{t("loadingCompetitions")}</output>
    case "error":
      return <LoadError retry={model.refetch}>{t("couldNotLoadCompetitions")}</LoadError>
    case "ready": {
      const workspaceContext: CompetitionWorkspaceContext = {
        view: model.view,
        ownEntryIds: model.ownEntryIds,
        onBack,
        profile: model.profile,
        refreshSession: model.refreshSession,
      }

      return (
        <>
          <CompetitionPageContent model={model} listRef={listRef} />
          <CompetitionWorkspace context={workspaceContext} onNotice={onNotice} />
        </>
      )
    }
  }
}
