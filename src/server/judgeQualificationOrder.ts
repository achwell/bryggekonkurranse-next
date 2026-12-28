import type { JudgeQualification } from "@/api/generated/types.gen"

const orderedQualifications: JudgeQualification[] = ["NORBRYGG", "BJCP", "SHBF", "OTHER", "NOT_CERTIFIED"]

export const effectiveJudgeQualifications = (qualifications: JudgeQualification[]): JudgeQualification[] => {
  const certified = qualifications.filter((qualification) => qualification !== "NOT_CERTIFIED")
  if (certified.length === 0) return ["NOT_CERTIFIED"]
  return certified.sort((first, second) => orderedQualifications.indexOf(first) - orderedQualifications.indexOf(second))
}
