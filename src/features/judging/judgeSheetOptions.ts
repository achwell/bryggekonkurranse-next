import { t } from "@/i18n/messages"
import type { SampleBody, SampleCarbonation, SampleClarity, SampleColor, SampleContainer, SampleFill } from "@/types"

export const containerLabels: Record<SampleContainer, string> = {
  GLASS_BOTTLE: t("glassBottle"),
  PET_BOTTLE: t("petBottle"),
  CAN: t("can"),
}
export const fillLabels: Record<SampleFill, string> = {
  LOW: t("lowLevel"),
  NORMAL: t("normal"),
  HIGH: t("high"),
  TO_TOP: t("filledToTheTop"),
}
export const colorLabels: Record<SampleColor, string> = {
  LIGHT_STRAW: t("paleStraw"),
  STRAW: t("straw"),
  GOLD: t("golden"),
  AMBER: t("amber"),
  COPPER: t("copper"),
  DARK_COPPER: t("darkCopper"),
  RED_BROWN: t("reddishBrownBrown"),
  DARK_BROWN: t("darkReddishBrownDarkBrown"),
  BROWN_BLACK: t("redBlackBrownBlack"),
  BLACK: t("black"),
  PINK: t("pink"),
  RED: t("red"),
}
export const clarityLabels: Record<SampleClarity, string> = {
  CLEAR: t("clear"),
  SLIGHT_HAZE: t("slightHaze"),
  MODERATE_HAZE: t("moderateHaze"),
  HEAVY_HAZE: t("heavyHaze"),
  OPAQUE: t("opaque"),
}
export const bodyLabels: Record<SampleBody, string> = { LIGHT: t("light"), MEDIUM: t("medium"), FULL: t("full") }
export const carbonationLabels: Record<SampleCarbonation, string> = {
  FLAT: t("flat"),
  LOW: t("lowLevel"),
  MEDIUM: t("mediumLevel"),
  HIGH: t("high"),
  OVERCARBONATED: t("overCarbonated"),
}

export const criteria = [
  {
    key: "aroma",
    label: t("aromaBouquet"),
    maximum: 15,
    prompt: t("describeMaltHopsEstersPhenolsAndOtherAromas"),
  },
  { key: "appearance", label: t("appearance"), maximum: 5, prompt: t("describeTheColorAndTextureOfTheFoam") },
  { key: "flavor", label: t("flavor"), maximum: 25, prompt: t("describeMaltHopsBalanceAndAftertaste") },
  {
    key: "mouthfeel",
    label: t("mouthfeel"),
    maximum: 5,
    prompt: t("commentOnAstringencyAndAlcoholWarmthAmongOtherThings"),
  },
] as const
