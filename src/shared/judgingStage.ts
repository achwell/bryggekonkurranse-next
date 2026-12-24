import { t } from "@/i18n/messages"
import type { JudgingStage } from "@/types"

export const stageLabels: Record<JudgingStage, string> = {
  PRELIMINARY: t("preliminaryRound"),
  CATEGORY_FINAL: t("categoryFinal"),
  OVERALL_FINAL: t("overallFinal"),
}
