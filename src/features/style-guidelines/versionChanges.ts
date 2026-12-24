import type { QueryClient } from "@tanstack/react-query"

import { ApiRequestError, updateStyleGuidelineVersion } from "@/api/client"
import { t } from "@/i18n/messages"
import { InputError } from "@/shared/forms/EditDialog"
import type { StyleCategoryData, StyleVersionWrite, VersionSnapshot } from "@/types"

import { styleGuidelineKeys } from "./styleGuidelinesApi"

export const saveVersion = async (guidelineId: string, snapshot: VersionSnapshot, body: StyleVersionWrite) => {
  if (!snapshot.etag) throw new InputError(t("reloadTheVersionBeforeSaving"))
  await updateStyleGuidelineVersion({
    path: { guidelineId, versionId: snapshot.version.id },
    headers: { "If-Match": snapshot.etag },
    body,
    throwOnError: true,
  })
}

export const invalidateStyleGuidelineQueries = (queryClient: QueryClient) =>
  queryClient.invalidateQueries({ queryKey: styleGuidelineKeys.all })

export const invalidateStyleVersion = (queryClient: QueryClient, versionId: string) =>
  queryClient.invalidateQueries({ queryKey: styleGuidelineKeys.versionPrefix(versionId) })

export const needsVersionRefresh = (failure: unknown) =>
  failure instanceof ApiRequestError && (failure.status === 404 || failure.status === 412)

export const withoutStyle = (category: StyleCategoryData, code: string) => ({
  ...category,
  styles: category.styles.filter((style) => style.code !== code),
})
