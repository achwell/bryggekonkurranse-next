import clsx from "clsx"
import { useState } from "react"
import Link from "next/link"

import type { JudgeReviewWrite } from "@/api/generated/types.gen"
import { zJudgeQualification } from "@/api/generated/zod.gen"
import { paths } from "@/app/paths"
import { EntryMeasurementsDetails, EntryStyleFieldsDetails } from "@/features/competitions/EntrySubmittedDetails"
import { t } from "@/i18n/messages"
import { osloDateInputValue } from "@/shared/formatDate"
import { formatStyleCode } from "@/shared/formatStyleCode"
import { DateInput } from "@/shared/forms/DateInput"
import { EditDialog, inputBox, textValue } from "@/shared/forms/EditDialog"
import { FieldLabel } from "@/shared/forms/FieldLabel"
import type { JudgeAssignment } from "@/types"

import { qualificationLabels } from "./judgeQualifications"
import { JudgeSheetFields, JudgeSheetGuide, readJudgeSheet } from "./JudgeSheet"
import { sampleCode } from "./JudgingDetails"

export const JudgeReviewDialog = ({
  assignment,
  competitionName,
  onClose,
  onSave,
}: {
  assignment: JudgeAssignment
  competitionName: string
  onClose: () => void
  onSave: (review: JudgeReviewWrite) => Promise<void>
}) => {
  const [date] = useState(
    () => assignment.review?.date ?? assignment.review?.sheet?.date ?? osloDateInputValue(new Date()),
  )
  const qualifications = assignment.judgeQualifications ?? []
  const savedQualification = assignment.review?.sheet?.assessment.qualification
  const selectedQualification =
    savedQualification && qualifications.includes(savedQualification) ? savedQualification : qualifications[0]
  const customFields = assignment.customFields ?? []
  const hasCustomFields = customFields.some(({ value }) => value)

  return (
    <EditDialog
      title={t("judgingSheet")}
      ready={assignment.beverageType !== "BEER" || qualifications.length > 0}
      wide={assignment.beverageType === "BEER"}
      conflictMessage={t("theRoundIsClosedOrYouAreParticipatingIn")}
      onClose={onClose}
      onSubmit={(form) =>
        onSave({
          ...(assignment.beverageType === "BEER"
            ? { sheet: readJudgeSheet(form) }
            : { score: Number(textValue(form, "score")) }),
          feedback: textValue(form, "feedback") || null,
          date: textValue(form, "date"),
        })
      }
    >
      <div className={clsx({ "grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]": assignment.beverageType === "BEER" })}>
        {assignment.beverageType === "BEER" && <JudgeSheetGuide />}
        <div className="grid min-w-0 gap-4">
          <section
            aria-label={t("reviewInformation")}
            className="grid gap-3 rounded-xl border border-line-subtle bg-surface-subtle p-3"
          >
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              {[
                [t("competition"), competitionName],
                [t("entryCode"), sampleCode(assignment.entryId)],
                [t("competitionCategory"), assignment.style.categoryName],
                [
                  assignment.beverageType === "BEER" ? t("beerType") : t("styleLabel"),
                  `${formatStyleCode(assignment.style.categoryNumber, assignment.style.code)} · ${assignment.style.name}`,
                ],
                [t("judge"), assignment.judgeName],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="font-semibold">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <DateInput className="max-w-80" label={t("date")} name="date" required defaultValue={date} />
            {assignment.beverageType === "BEER" && (
              <fieldset className="grid gap-2">
                <legend className="mb-1 text-sm font-semibold">
                  <FieldLabel required>{t("judgeQualification")}</FieldLabel>
                </legend>
                <div className="flex flex-wrap gap-x-4 gap-y-2">
                  {zJudgeQualification.options.map((qualification) => {
                    const available = qualifications.includes(qualification)
                    return (
                      <label key={qualification} className="inline-flex! items-center gap-2 has-disabled:opacity-60">
                        <input
                          type="radio"
                          name="qualification"
                          value={qualification}
                          disabled={!available}
                          required={available}
                          defaultChecked={qualification === selectedQualification}
                          className="size-4! min-h-0! shrink-0 p-0!"
                        />
                        {qualificationLabels[qualification]}
                      </label>
                    )
                  })}
                </div>
                {qualifications.length === 0 && (
                  <p className="text-sm">
                    {t("selectAtLeastOneJudgeQualificationUnder")}{" "}
                    <Link className="underline" href={paths.account} onClick={onClose}>
                      {t("myAccount")}
                    </Link>{" "}
                    {t("beforeSavingTheJudgingSheet")}
                  </p>
                )}
              </fieldset>
            )}
          </section>
          {(assignment.measurements || hasCustomFields) && (
            <section
              className="grid gap-3 rounded-xl border border-line-subtle bg-surface-subtle p-3"
              aria-label={t("entryInformation")}
            >
              {assignment.measurements && (
                <div>
                  <h3 className="font-semibold">
                    {assignment.beverageType === "BEER" ? t("brewingDetails") : t("productionDetails")}
                  </h3>
                  <EntryMeasurementsDetails measurements={assignment.measurements} />
                </div>
              )}
              {hasCustomFields && (
                <div>
                  <h3 className="font-semibold">{t("styleSpecificInformation")}</h3>
                  <EntryStyleFieldsDetails fields={customFields} />
                </div>
              )}
            </section>
          )}
          {assignment.beverageType === "BEER" ? (
            <JudgeSheetFields
              sheet={assignment.review?.sheet}
              styleProfile={assignment.styleProfile}
              styleProfileSource={assignment.styleProfileSource}
            />
          ) : (
            <label className="max-w-48">
              <FieldLabel required>{t("scoreRange", { maximum: 50 })}</FieldLabel>{" "}
              <input
                name="score"
                type="number"
                min="0"
                max="50"
                step="1"
                required
                defaultValue={assignment.review?.score}
              />
            </label>
          )}
          <label>
            {assignment.beverageType === "BEER"
              ? t("additionalFeedbackForTheBrewerGeneralAssessmentSuggestionsFor")
              : t("feedback")}
            <textarea
              name="feedback"
              className={inputBox}
              maxLength={8000}
              rows={5}
              defaultValue={assignment.review?.feedback ?? ""}
            />
          </label>
        </div>
      </div>
    </EditDialog>
  )
}
