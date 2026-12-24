import { t } from "@/i18n/messages"
import { SelectionButtons } from "@/shared/forms/SelectionButtons"
import { stageLabels } from "@/shared/judgingStage"
import type { JudgingStage } from "@/types"

export const competitionStages: JudgingStage[] = ["PRELIMINARY", "CATEGORY_FINAL", "OVERALL_FINAL"]

type CompetitionJudgingStagesFieldsetProps = {
  disabled: boolean
  selectedStages: JudgingStage[]
  onChange: (stages: JudgingStage[]) => void
  preliminaryAdvances: number
  categoryFinalAdvances: number
  onPreliminaryAdvancesChange: (value: number) => void
  onCategoryFinalAdvancesChange: (value: number) => void
}

export const CompetitionJudgingStagesFieldset = ({
  disabled,
  selectedStages,
  onChange,
  preliminaryAdvances,
  categoryFinalAdvances,
  onPreliminaryAdvancesChange,
  onCategoryFinalAdvancesChange,
}: CompetitionJudgingStagesFieldsetProps) => (
  <fieldset disabled={disabled} className="grid gap-3 rounded-xl border border-line-subtle p-3">
    <legend className="px-1 font-semibold">{t("competitionStages")}</legend>
    <p className="hint">{t("stagesLockedAfterRoundCreated")}</p>
    <SelectionButtons selectAll={() => onChange(competitionStages)} clearAll={() => onChange([])} />
    {competitionStages.map((stage) => (
      <label key={stage} className="flex items-center gap-2">
        <input
          type="checkbox"
          className="size-4! min-h-0!"
          checked={selectedStages.includes(stage)}
          onChange={(event) => {
            const checked = event.target.checked
            onChange(competitionStages.filter((item) => (item === stage ? checked : selectedStages.includes(item))))
          }}
        />
        {stageLabels[stage]}
      </label>
    ))}
    {selectedStages.slice(0, -1).map((stage) => (
      <label key={stage}>
        {t("advancesPerCategory", { stage: stageLabels[stage] })}
        <input
          type="number"
          name={stage === "PRELIMINARY" ? "preliminaryAdvances" : "categoryFinalAdvances"}
          min={1}
          max={2147483647}
          step={1}
          required
          value={stage === "PRELIMINARY" ? preliminaryAdvances : categoryFinalAdvances}
          onChange={(event) => {
            const value = Number(event.target.value)
            if (stage === "PRELIMINARY") onPreliminaryAdvancesChange(value)
            else onCategoryFinalAdvancesChange(value)
          }}
        />
      </label>
    ))}
  </fieldset>
)
