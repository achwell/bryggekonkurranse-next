import { useQueryClient } from "@tanstack/react-query"
import clsx from "clsx"
import { useState } from "react"
import { useDispatch } from "react-redux"

import { ApiRequestError } from "@/api/client"
import { refreshSessionOnError } from "@/features/auth/sessionErrors"
import { invalidateJudgingChange } from "@/features/competitions/competitionChanges"
import { invalidateCompetitionQueries } from "@/features/competitions/competitionsApi"
import { t } from "@/i18n/messages"
import { secondaryButton } from "@/shared/buttonStyles"
import { DisqualificationNotice } from "@/shared/DisqualificationNotice"
import { inputBox, InputError } from "@/shared/forms/EditDialog"
import { LoadError } from "@/shared/LoadError"
import type { CompetitionDetails, CompetitionStyleVersion } from "@/types"

import { invalidateJudgingQueries, useJudgingWorkspaceQuery } from "./judgingApi"
import { JudgingStyle, sampleCode, siteLabel } from "./JudgingDetails"
import { JudgingRounds } from "./JudgingRounds"
import { judgeDisplayName } from "./judgingWorkspace"
import { OrganizerJudgingEditor } from "./OrganizerJudgingEditor"
import type { OrganizerEditorState } from "./OrganizerJudgingEditorTypes"

export const OrganizerJudging = ({
  competitionId,
  versions,
  competition,
  refreshSession,
}: {
  competitionId: string
  versions: CompetitionStyleVersion[]
  competition: CompetitionDetails
  refreshSession: () => Promise<void>
}) => {
  const dispatch = useDispatch()
  const queryClient = useQueryClient()
  const query = useJudgingWorkspaceQuery(competitionId)
  const [editor, setEditor] = useState<OrganizerEditorState>()
  const [siteId, setSiteId] = useState("")
  const [notice, setNotice] = useState("")
  const close = () => setEditor(undefined)
  const workspace = query.data
  const judgesById = new Map(workspace?.judges.map((judge) => [judge.id, judge]) ?? [])
  const sitesById = new Map(workspace?.sites.map((site) => [site.id, site]) ?? [])
  const selectedSite = workspace?.sites.find((site) => site.id === siteId) ?? workspace?.sites[0]

  const save = async (
    action: () => Promise<unknown>,
    message: string,
    changes?: { entries?: boolean; ranking?: boolean },
  ) => {
    try {
      await action()
    } catch (failure) {
      await refreshSessionOnError(failure, refreshSession)
      if (failure instanceof ApiRequestError) {
        if ([404, 409, 422].includes(failure.status)) void query.refetch()
        if (failure.status === 422) throw new InputError(t("checkThatJudgesAndEntriesAreAvailableForThis"))
      }
      throw failure
    }
    dispatch(invalidateJudgingChange(competitionId, changes))
    void invalidateJudgingQueries(queryClient, competitionId)
    void invalidateCompetitionQueries(queryClient)
    setNotice(message)
  }

  return (
    <section className="grid gap-4 border-t border-line-subtle pt-4" aria-label={t("judgingPlan")}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-serif text-xl">{t("judgingPlan")}</h3>
        {workspace && (
          <button
            className={secondaryButton}
            type="button"
            onClick={() => void query.refetch()}
            aria-busy={query.isFetching}
            disabled={query.isFetching}
          >
            {t("refreshJudgingPlan")}
          </button>
        )}
      </div>
      {notice && <output className="notice">{notice}</output>}
      {query.isLoading && <output>{t("loadingJudgingPlan")}</output>}
      {query.isError && <LoadError retry={query.refetch}>{t("couldNotLoadTheJudgingPlan")}</LoadError>}
      {workspace && (
        <>
          {selectedSite ? (
            <div className="grid gap-2 rounded-xl border border-line-subtle bg-white p-3">
              <label>
                {t("judgingSite")}{" "}
                <select
                  className={inputBox}
                  value={selectedSite.id}
                  onChange={(event) => setSiteId(event.target.value)}
                >
                  {workspace.sites.map((site) => (
                    <option key={site.id} value={site.id}>
                      {siteLabel(site, versions)}
                    </option>
                  ))}
                </select>
              </label>
              <p className="text-sm">
                {workspace.judges
                  .filter((judge) => selectedSite.judgeIds.includes(judge.id))
                  .map(judgeDisplayName)
                  .join(", ") || t("noJudgesAssignedToThisJudgingSite")}
              </p>
              <button
                className={clsx(secondaryButton, "justify-self-start")}
                type="button"
                onClick={() => setEditor({ kind: "site", site: selectedSite })}
              >
                {t("editJudgingSite")}
              </button>
            </div>
          ) : (
            <p>{t("judgingSitesAppearWhenACategoryHasEntries")}</p>
          )}
          <details className="rounded-xl border border-line-subtle bg-white p-3">
            <summary className="cursor-pointer font-semibold">{t("allCompetitionEntries")}</summary>
            {workspace.entries.length === 0 ? (
              <p className="mt-3">{t("noCompetitionEntries")}</p>
            ) : (
              <ul className="mt-3 grid gap-2">
                {workspace.entries.map((entry) => {
                  let disqualificationLabel = t("disqualifyEntry")
                  if (entry.disqualificationComment) disqualificationLabel = t("editDisqualification")
                  return (
                    <li key={entry.id} className="flex flex-wrap justify-between gap-2">
                      <div>
                        <p className="font-semibold">
                          {t("entrySample", { entry: entry.name, code: sampleCode(entry.id) })}
                        </p>
                        <JudgingStyle style={entry.style} />
                        {entry.disqualificationComment && (
                          <DisqualificationNotice comment={entry.disqualificationComment} />
                        )}
                      </div>
                      {workspace.disqualificationAllowed && (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            className={secondaryButton}
                            onClick={() => setEditor({ kind: "disqualify", entry })}
                          >
                            {disqualificationLabel}
                          </button>
                          {entry.disqualificationComment && (
                            <button
                              type="button"
                              className={secondaryButton}
                              onClick={() => setEditor({ kind: "reinstate", entry })}
                            >
                              {t("reinstateEntry")}
                            </button>
                          )}
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </details>
          <section className="grid gap-2 rounded-xl border border-line-subtle bg-white p-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="font-semibold">{t("judgingPanels")}</h4>
              <button className={secondaryButton} type="button" onClick={() => setEditor({ kind: "createPanel" })}>
                {t("createJudgingPanel")}
              </button>
            </div>
            {workspace.panels.length ? (
              <ul className="grid gap-2">
                {workspace.panels.map((panel) => {
                  const site = panel.siteId ? sitesById.get(panel.siteId) : undefined
                  let judgingSiteName = t("noJudgingSite")
                  if (site) judgingSiteName = siteLabel(site, versions)
                  const panelJudgeNames = panel.judgeIds.map((id) => {
                    const judge = judgesById.get(id)
                    if (judge) return judgeDisplayName(judge)
                    return t("unavailablePanelJudge")
                  })
                  return (
                    <li key={panel.id}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-semibold">{panel.name}</p>
                          <p className="text-sm">{judgingSiteName}</p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            className={secondaryButton}
                            type="button"
                            onClick={() => setEditor({ kind: "editPanel", panel })}
                          >
                            {t("editJudgingPanel")}
                          </button>
                          <button
                            className={secondaryButton}
                            type="button"
                            onClick={() => setEditor({ kind: "deletePanel", panel })}
                          >
                            {t("deleteJudgingPanel")}
                          </button>
                        </div>
                      </div>
                      <p className="text-sm">{panelJudgeNames.join(", ")}</p>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p>{t("noJudgingPanels")}</p>
            )}
          </section>
          <JudgingRounds workspace={workspace} setEditor={setEditor} />
        </>
      )}
      {editor && workspace && (
        <OrganizerJudgingEditor
          editor={editor}
          workspace={workspace}
          competitionId={competitionId}
          competition={competition}
          versions={versions}
          close={close}
          save={save}
        />
      )}
    </section>
  )
}
