import { t } from "@/i18n/messages"
import type { JudgeQualification } from "@/types"

export const qualificationLabels: Record<JudgeQualification, string> = {
  NORBRYGG: t("norbrygg"),
  BJCP: t("bjcp"),
  SHBF: t("shbf"),
  OTHER: t("other"),
  NOT_CERTIFIED: t("notCertified"),
}
