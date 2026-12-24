import type { EntryFieldValue, StyleEntryField } from "@/types"

export const isBasicStyleField = (field: StyleEntryField) =>
  field.type === "BASE_STYLE" && field.label.trim().toLowerCase() === "grunnleggende stil"

export const displayFieldValue = ({ field, displayValue, value }: EntryFieldValue) =>
  isBasicStyleField(field) && displayValue ? displayValue.replace(/ \([^()]*\)$/, "") : (displayValue ?? value)
