import { t } from "@/i18n/messages"
import type { Carbonation, Sweetness } from "@/types"

export const sweetnessLabels: Record<Sweetness, string> = {
  DRY: t("dry"),
  SEMI_DRY: t("semiDry"),
  MEDIUM: t("mediumSweet"),
  SEMI_SWEET: t("semiSweet"),
  SWEET: t("sweet"),
}

export const carbonationLabels: Record<Carbonation, string> = {
  STILL: t("still"),
  PETILLANT: t("lightlyCarbonated"),
  SPARKLING: t("sparkling"),
}
