import type { NextRequest } from "next/server"

import norwegianCatalog from "@/i18n/catalog.nb.json"
import englishCatalog from "@/i18n/catalog.en.json"

export const dynamic = "force-dynamic"

type Context = { params: Promise<{ language: string }> }

export async function GET(_request: NextRequest, context: Context) {
  const { language } = await context.params
  const normalized = language.replaceAll("_", "-")
  let primaryLanguage = ""
  try {
    primaryLanguage = Intl.getCanonicalLocales(normalized)[0]?.split("-")[0]?.toLowerCase() ?? ""
  } catch {
    // Spring falls back to the Norwegian catalog for malformed language tags.
  }

  return Response.json(primaryLanguage === "en" ? englishCatalog : norwegianCatalog)
}
