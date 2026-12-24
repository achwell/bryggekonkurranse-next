import type { StyleImportPreview } from "@/api/generated/types.gen"
import { t } from "@/i18n/messages"
import { LoadError } from "@/shared/LoadError"

import { useStyleVersionQuery } from "./styleGuidelinesApi"
import {
  PreviewBlock,
  PreviewStyleDescription,
  styleList,
  styleTitle,
  StyleVersionChanges,
} from "./StyleVersionChanges"

const VersionComparison = ({
  guidelineId,
  previous,
  preview,
}: {
  guidelineId: string
  previous: NonNullable<StyleImportPreview["previousVersion"]>
  preview: StyleImportPreview
}) => {
  const query = useStyleVersionQuery({ guidelineId, versionId: previous.id })
  if (query.isError) {
    return <LoadError retry={query.refetch}>{t("couldNotLoadTheVersion")}</LoadError>
  }
  if (!query.data) {
    return <output>{t("loadingVersion")}</output>
  }
  return (
    <StyleVersionChanges
      before={query.data.version.categories}
      after={preview.categories}
      positionalCodes={preview.format === "Brewers Association PDF"}
    />
  )
}

export const StyleImportContents = ({ guidelineId, preview }: { guidelineId: string; preview: StyleImportPreview }) => (
  <>
    <PreviewBlock title={t("styleImportPreviewContents")}>
      {preview.categories.map((category) => (
        <PreviewBlock key={category.number} title={`${category.number}. ${category.name} (${category.styles.length})`}>
          {styleList(category).map((style) => (
            <PreviewBlock key={style.code} title={styleTitle(category.number, style)}>
              <PreviewStyleDescription style={style} />
            </PreviewBlock>
          ))}
        </PreviewBlock>
      ))}
    </PreviewBlock>
    {preview.previousVersion && (
      <PreviewBlock title={t("styleImportComparePrevious", { version: preview.previousVersion.label })}>
        <VersionComparison guidelineId={guidelineId} previous={preview.previousVersion} preview={preview} />
      </PreviewBlock>
    )}
  </>
)
