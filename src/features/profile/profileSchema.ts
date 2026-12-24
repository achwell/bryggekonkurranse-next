import { parsePhoneNumberFromString } from "libphonenumber-js"
import { z } from "zod"

import { zProfileFields } from "@/api/generated/zod.gen"
import { t } from "@/i18n/messages"
import type { ProfileFields, ProfileInput } from "@/types"

const fields = zProfileFields.shape
const requiredText = <T extends z.ZodType<string, string>>(schema: T, label: string) =>
  z
    .string()
    .trim()
    .min(1, t("requiredField", { field: label.toLocaleLowerCase() }))
    .pipe(schema)

// The form uses text inputs even when the API can return a missing profile value.
export const profileSchema = zProfileFields.extend({
  first_name: requiredText(fields.first_name.unwrap(), t("firstName")),
  middle_name: z.string().trim().pipe(fields.middle_name.unwrap().unwrap()),
  last_name: requiredText(fields.last_name.unwrap(), t("lastName")),
  address: requiredText(fields.address.unwrap(), t("address")),
  zip: z
    .string()
    .trim()
    .regex(/^[0-9]{4}$/, t("postalCodeFourDigits"))
    .pipe(fields.zip.unwrap()),
  city: requiredText(fields.city.unwrap(), t("city")),
  phone: z
    .string()
    .trim()
    .min(1, t("requiredField", { field: t("phoneNumber").toLocaleLowerCase() }))
    .transform((value) => value.replace(/\s+/g, "").replace(/^00/, "+"))
    .refine((value) => {
      const parsed = parsePhoneNumberFromString(value, "NO")
      return parsed?.isValid() ?? false
    }, t("phoneNumberEightDigits"))
    .transform((value) => {
      return parsePhoneNumberFromString(value, "NO")?.formatInternational() ?? value
    }),
  email: requiredText(fields.email.unwrap(), t("emailAddress")),
  brewery_name: z.string().trim().max(160).optional(),
})

export const profileValues = (profile?: ProfileFields): ProfileInput => {
  return {
    first_name: profile?.first_name ?? "",
    middle_name: profile?.middle_name ?? "",
    last_name: profile?.last_name ?? "",
    address: profile?.address ?? "",
    zip: profile?.zip ?? "",
    city: profile?.city ?? "",
    phone: profile?.phone ?? "",
    email: profile?.email ?? "",
    brewery_name: profile?.brewery_name ?? "",
    judge_qualifications: [],
  }
}
