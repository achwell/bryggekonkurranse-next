import { getLocale } from "@/i18n/language"

export const formatDate = (date: string) =>
  new Intl.DateTimeFormat(getLocale(), { dateStyle: "long", timeZone: "UTC" }).format(new Date(date))

export const formatDateTime = (date: string) =>
  new Intl.DateTimeFormat(getLocale(), {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Europe/Oslo",
  }).format(new Date(date))

export const osloDateInputValue = (date: Date) => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Oslo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date)
  const value = (type: Intl.DateTimeFormatPartTypes) => {
    const part = parts.find((item) => item.type === type)
    if (!part) throw new Error(`Missing date part: ${type}`)
    return part.value
  }
  return `${value("year")}-${value("month")}-${value("day")}`
}
