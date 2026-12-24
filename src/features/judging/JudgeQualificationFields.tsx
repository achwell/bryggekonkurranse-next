import { useId } from "react"

import { zJudgeQualification } from "@/api/generated/zod.gen"
import { t } from "@/i18n/messages"
import { FieldLabel } from "@/shared/forms/FieldLabel"
import type { JudgeQualification } from "@/types"

import { qualificationLabels } from "./judgeQualifications"

export const JudgeQualificationFields = ({
  name,
  selected,
  onBlur,
  onChange,
  error,
}: {
  name: string
  selected: JudgeQualification[]
  onBlur: () => void
  onChange: (selected: JudgeQualification[]) => void
  error?: string
}) => {
  const helpId = useId()
  return (
    <fieldset className="grid gap-2 rounded-xl border border-line-subtle p-3" aria-describedby={helpId}>
      <legend className="px-1 font-semibold">
        <FieldLabel required>{t("judgeQualification")}</FieldLabel>
      </legend>
      <p id={helpId} className="text-sm text-accent-strong">
        {t("selectAtLeastOneQualification")}
      </p>
      {zJudgeQualification.options.map((qualification) => (
        <label key={qualification} className="inline-flex! w-fit items-center gap-2">
          <input
            type="checkbox"
            name={name}
            value={qualification}
            checked={selected.includes(qualification)}
            onBlur={onBlur}
            onChange={(event) => {
              if (!event.target.checked) {
                onChange(selected.filter((item) => item !== qualification))
              } else if (qualification === "NOT_CERTIFIED") {
                onChange([qualification])
              } else {
                onChange([...selected.filter((item) => item !== "NOT_CERTIFIED"), qualification])
              }
            }}
            className="size-4! min-h-0! shrink-0 p-0!"
          />
          {qualificationLabels[qualification]}
        </label>
      ))}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  )
}
