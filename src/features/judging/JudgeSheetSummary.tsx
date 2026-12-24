import { t } from "@/i18n/messages"
import { formatDate } from "@/shared/formatDate"
import type { CompletedJudgeSheet } from "@/types"

import { qualificationLabels } from "./judgeQualifications"
import {
  bodyLabels,
  carbonationLabels,
  clarityLabels,
  colorLabels,
  containerLabels,
  criteria,
  fillLabels,
} from "./judgeSheetOptions"

export const JudgeSheetSummary = ({ sheet }: { sheet: CompletedJudgeSheet }) => {
  const s = sheet.assessment
  return (
    <details className="mt-2 rounded-lg border border-line-subtle p-3 text-sm">
      <summary className="cursor-pointer font-semibold">
        {t("judgingSheetDate", { date: formatDate(sheet.date) })}
      </summary>
      <dl className="mt-2 grid gap-3">
        <div>
          <dt className="font-semibold">{t("judgeQualification")}</dt>
          <dd>{qualificationLabels[s.qualification]}</dd>
        </div>
        <div>
          <dt className="font-semibold">{t("container")}</dt>
          <dd>
            {containerLabels[s.container]} · {fillLabels[s.fill]}
          </dd>
          {s.containerComment && <dd className="whitespace-pre-wrap">{s.containerComment}</dd>}
        </div>
        {criteria.map(({ key, label, maximum }) => (
          <div key={key}>
            <dt className="font-semibold">
              {t("criterionScore", { criterion: label, score: s[key].score ?? "", maximum })}
            </dt>
            {key === "appearance" && (
              <dd>
                {colorLabels[s.color]} · {clarityLabels[s.clarity]}
                {s.particles && ` · ${t("particles")}`}
              </dd>
            )}
            {key === "mouthfeel" && (
              <dd>
                {t("bodyAndCarbonation", {
                  body: bodyLabels[s.body].toLowerCase(),
                  carbonation: carbonationLabels[s.carbonation].toLowerCase(),
                })}
              </dd>
            )}
            <dd className="break-words whitespace-pre-wrap">{s[key].description}</dd>
            {(key === "aroma" || key === "flavor") && s[key].deduction && (
              <dd className="break-words whitespace-pre-wrap">
                <strong>{t("reasonForDeduction")} </strong>
                {s[key].deduction}
              </dd>
            )}
          </div>
        ))}
      </dl>
    </details>
  )
}
