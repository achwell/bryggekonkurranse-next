import { useState } from "react"

import { getLocale } from "@/i18n/language"
import { t } from "@/i18n/messages"
import { EditDialog, inputBox, InputError, nameValue } from "@/shared/forms/EditDialog"
import { FieldLabel } from "@/shared/forms/FieldLabel"
import { CheckboxSelectionButtons } from "@/shared/forms/SelectionButtons"
import { stageLabels } from "@/shared/judgingStage"
import type {
  CompetitionDetails,
  CompetitionStyleVersion,
  JudgingEntry,
  JudgingRoundWrite,
  JudgingStage,
  JudgingWorkspace,
} from "@/types"

import { sampleCode, siteLabel } from "./JudgingDetails"
import {
  allEntriesHaveScores,
  availableEntriesForRound,
  availableJudgingStages,
  availableSitesForRound,
  buildJudgingRoundModel,
  suggestAdvancements,
  totalEligibleScores,
} from "./advancement"

type Props = {
  workspace: JudgingWorkspace
  competition: CompetitionDetails
  versions: CompetitionStyleVersion[]
  onSave: (round: JudgingRoundWrite) => Promise<void>
  onClose: () => void
}

export const RoundEditor = ({ workspace, competition, versions, onSave, onClose }: Props) => {
  const activeEntries = workspace.entries.filter((entry) => !entry.disqualificationComment)
  const [stage, setStage] = useState<JudgingStage>(competition.judgingStages[0])
  const [siteId, setSiteId] = useState("")
  const stages = competition.judgingStages
  const sitesByCategory = new Map(
    workspace.sites.map((site) => [`${site.versionId}:${site.categoryNumber}`, site]),
  )
  const roundModel = buildJudgingRoundModel(workspace.rounds)
  const { roundsByStage, entryIdsByStage } = roundModel
  const categorySite = (entry: JudgingEntry) =>
    sitesByCategory.get(`${entry.style.versionId}:${entry.style.categoryNumber}`)
  const categoryByEntryId = new Map(activeEntries.map((entry) => [entry.id, categorySite(entry)?.id]))
  const availableStages = availableJudgingStages({
    stages,
    activeEntryIds: activeEntries.map((entry) => entry.id),
    categoryByEntryId,
    roundModel,
  })
  const chosenStage = availableStages.includes(stage) ? stage : availableStages[0]
  const index = stages.indexOf(chosenStage)
  const current = roundsByStage.get(chosenStage) ?? []
  const scheduled = entryIdsByStage.get(chosenStage) ?? new Set<string>()
  const previous = index > 0 ? (roundsByStage.get(stages[index - 1]) ?? []) : []
  const previousIds = new Set(previous.flatMap((round) => (round.id ? [round.id] : [])))
  const sourceIds = index > 0 ? (entryIdsByStage.get(stages[index - 1]) ?? new Set<string>()) : new Set<string>()
  const source = activeEntries.filter((entry) => index === 0 || sourceIds.has(entry.id))
  const sites = availableSitesForRound({
    sites: workspace.sites,
    entries: source,
    categoryByEntryId,
    scheduledEntryIds: scheduled,
    usedSiteIds: new Set(current.map((round) => round.siteId)),
    categoryFinal: chosenStage === "CATEGORY_FINAL",
    overallFinal: chosenStage === "OVERALL_FINAL",
  })
  const selectedSite = sites.find((site) => site.id === siteId) ?? sites[0]
  const eligible = availableEntriesForRound({
    entries: source,
    siteId: selectedSite?.id,
    categoryByEntryId,
    scheduledEntryIds: scheduled,
    overallFinal: chosenStage === "OVERALL_FINAL",
  })
  const scoreTotals = new Map(
    source.map((entry) => [
      entry.id,
      totalEligibleScores(entry.assignments, previousIds),
    ]),
  )
  const scoreFor = (entryId: string) => scoreTotals.get(entryId) ?? { total: 0, count: 0 }
  const missingScores = index > 0 && !allEntriesHaveScores(source.map((entry) => entry.id), scoreTotals)

  const suggested = new Set<string>()
  let tie = false
  if (index > 0) {
    const limit =
      stages[index - 1] === "PRELIMINARY" ? competition.preliminaryAdvances : competition.categoryFinalAdvances
    const advancement = suggestAdvancements(
      eligible.flatMap((entry) => {
        const score = scoreFor(entry.id)
        const category = categoryByEntryId.get(entry.id)
        return category && score.count ? [{ id: entry.id, categoryId: category, ...score }] : []
      }),
      limit,
    )
    for (const id of advancement.suggestedIds) suggested.add(id)
    tie = advancement.hasTie
  } else if (chosenStage !== "PRELIMINARY") {
    eligible.forEach((entry) => suggested.add(entry.id))
  }

  return (
    <EditDialog
      title={t("createRound")}
      ready={!!chosenStage && !!eligible.length && !missingScores}
      conflictMessage={t("aRoundCannotBeCreatedAtThisStageRefresh")}
      onClose={onClose}
      onSubmit={(form) => {
        const entryIds = form.getAll("entryId").map(String)
        if (!chosenStage || !selectedSite || !entryIds.length) throw new InputError(t("selectAtLeastOneEntry"))
        return onSave({ stage: chosenStage, siteId: selectedSite.id, name: nameValue(form, "name"), entryIds })
      }}
    >
      {availableStages.length ? (
        <>
          <label>
            {t("stage")}{" "}
            <select
              className={inputBox}
              value={chosenStage}
              onChange={(event) => {
                setStage(event.target.value as JudgingStage)
                setSiteId("")
              }}
            >
              {availableStages.map((item) => (
                <option key={item} value={item}>
                  {stageLabels[item]}
                </option>
              ))}
            </select>
          </label>
          <label>
            <FieldLabel required>{t("judgingSite")}</FieldLabel>{" "}
            <select
              className={inputBox}
              value={selectedSite?.id ?? ""}
              onChange={(event) => setSiteId(event.target.value)}
              required
            >
              {sites.map((site) => (
                <option key={site.id} value={site.id}>
                  {siteLabel(site, versions)}
                </option>
              ))}
            </select>
          </label>
          <label>
            <FieldLabel required>{t("roundName")}</FieldLabel>{" "}
            <input name="name" maxLength={160} required placeholder={stageLabels[chosenStage]} />
          </label>
          {index > 0 && <p>{t("automaticAdvancementCanBeOverridden")}</p>}
          {missingScores && (
            <p className="error" role="alert">
              {t("previousStageMissingScores")}
            </p>
          )}
          {tie && <p className="notice">{t("advancementTieNeedsDecision")}</p>}
          {index === 0 && chosenStage !== "PRELIMINARY" && <p>{t("firstFinalIncludesAllEntries")}</p>}
          <fieldset
            className="grid gap-2 rounded-lg border border-line-subtle p-3"
            key={`${chosenStage}-${selectedSite?.id}`}
          >
            <legend className="px-1 font-semibold">
              <FieldLabel required>{t("entriesInRound")}</FieldLabel>
            </legend>
            {!!eligible.length && <CheckboxSelectionButtons name="entryId" />}
            {eligible.map((entry) => {
              const score = scoreFor(entry.id)
              return (
                <label key={entry.id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="entryId"
                    value={entry.id}
                    defaultChecked={suggested.has(entry.id)}
                    className="size-4! min-h-0! shrink-0 p-0!"
                  />
                  <span>
                    {entry.name} · {entry.style.categoryName} · {sampleCode(entry.id)}
                    {index > 0 &&
                    score.count > 0 &&
                      ` · ${t("roundAverageValue", {
                        average: new Intl.NumberFormat(getLocale(), { maximumFractionDigits: 4 }).format(
                          score.total / score.count,
                        ),
                      })}`}
                  </span>
                </label>
              )
            })}
            {eligible.length === 0 && <p>{t("noEntriesAreAvailableForThisRound")}</p>}
          </fieldset>
        </>
      ) : (
        <p>{t("completeOpenRoundsBeforeCreatingTheNextFinal")}</p>
      )}
    </EditDialog>
  )
}
