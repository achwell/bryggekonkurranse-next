import type { z } from "zod"

import { zRegistrationWritable } from "@/api/generated/zod.gen"
import { t } from "@/i18n/messages"

export const passwordSchema = zRegistrationWritable.pick({ password: true }).extend({
  password: zRegistrationWritable.shape.password.refine((value) => value.trim().length > 0, t("enterAPassword")),
})

export const localizedValidationError: z.core.$ZodErrorMap = (issue) => {
  if (issue.code === "too_big" && issue.origin === "string")
    return t("maximumCharacters", { count: Number(issue.maximum) })
  if (issue.code === "too_small" && issue.origin === "string")
    return t("minimumCharacters", { count: Number(issue.minimum) })
  if (issue.code === "invalid_format" && issue.format === "email") return t("enterAValidEmailAddress")
}
