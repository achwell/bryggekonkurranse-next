import { useEffect, useRef, useState } from "react"

import { ApiRequestError } from "@/api/client"
import type { StyleImportPreview } from "@/api/generated/types.gen"
import { refreshSessionOnError } from "@/features/auth/sessionErrors"
import { t } from "@/i18n/messages"
import { secondaryButton } from "@/shared/buttonStyles"
import { EditDialog, InputError, textValue } from "@/shared/forms/EditDialog"
import { FieldLabel } from "@/shared/forms/FieldLabel"

import { useImportStyleGuidelineVersionMutation, usePreviewStyleGuidelineImportMutation } from "./styleGuidelinesApi"
import { type ImportChoices, StyleImportConflicts } from "./StyleImportConflicts"
import { StyleImportContents } from "./StyleImportContents"

type ImportBody = { file: File; label?: string; edition?: string }

export const StyleImportDialog = ({
  guidelineId,
  onImported,
  onClose,
  refreshSession,
}: {
  guidelineId: string
  onImported: (versionId: string) => void
  onClose: () => void
  refreshSession: () => Promise<void>
}) => {
  const [review, setReview] = useState<{ body: ImportBody; summary: StyleImportPreview }>()
  const [choices, setChoices] = useState<ImportChoices>({})
  const [refreshed, setRefreshed] = useState(false)
  const [draft, setDraft] = useState<ImportBody>()
  const importMutation = useImportStyleGuidelineVersionMutation()
  const previewMutation = usePreviewStyleGuidelineImportMutation()
  const previewHeading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (review) {
      previewHeading.current?.focus()
    }
  }, [review])

  const submit = async (form: FormData) => {
    const path = { guidelineId }
    try {
      if (review) {
        const data = await importMutation.mutateAsync({
          path,
          body: {
            ...review.body,
            resolutions: JSON.stringify({ revision: review.summary.revision, choices }),
          },
          throwOnError: true,
        })
        onImported(data.id)
        return
      }
      const selected = form.get("file")
      const file = selected instanceof File && selected.size ? selected : draft?.file
      if (!file) {
        throw new InputError(t("styleImportUnrecognized"))
      }
      if (file.size > 12 * 1024 * 1024) {
        throw new InputError(t("styleImportTooLarge"))
      }
      const body = {
        file,
        label: textValue(form, "label") || undefined,
        edition: textValue(form, "edition") || undefined,
      }
      const data = await previewMutation.mutateAsync({ path, body, throwOnError: true })
      setChoices({})
      setRefreshed(false)
      setReview({ body, summary: data })
      return false as const
    } catch (failure) {
      await refreshSessionOnError(failure, refreshSession)
      if (review && failure instanceof ApiRequestError && failure.status === 422) {
        const data = await previewMutation.mutateAsync({ path, body: review.body, throwOnError: true })
        setChoices({})
        setRefreshed(true)
        setReview({ ...review, summary: data })
        return false as const
      }
      if (review && failure instanceof ApiRequestError && failure.status === 409) {
        setReview({ ...review, summary: { ...review.summary, versionNameInUse: true } })
        return false as const
      }
      if (failure instanceof ApiRequestError && [400, 415].includes(failure.status)) {
        throw new InputError(t("styleImportUnrecognized"))
      }
      if (failure instanceof ApiRequestError && failure.status === 413) {
        throw new InputError(t("styleImportTooLarge"))
      }
      throw failure
    }
  }

  return (
    <EditDialog
      title={t("importStyleVersion")}
      wide={!!review}
      ready={
        !review || (!review.summary.versionNameInUse && review.summary.conflicts.every(({ key }) => !!choices[key]))
      }
      submitLabel={t(review ? "styleImportConfirm" : "preview")}
      onClose={onClose}
      onSubmit={submit}
    >
      {review ? (
        <>
          <h3 ref={previewHeading} tabIndex={-1}>
            {t("preview")}
          </h3>
          <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2">
            <dt>{t("styleImportFormat")}</dt>
            <dd>{review.summary.format}</dd>
            <dt>{t("styleImportSourceEdition")}</dt>
            <dd>{review.summary.edition}</dd>
            <dt>{t("versionName")}</dt>
            <dd className="wrap-anywhere">{review.summary.versionLabel}</dd>
            <dt>{t("styleImportCategories")}</dt>
            <dd>{review.summary.categoryCount}</dd>
            <dt>{t("styleImportStyles")}</dt>
            <dd>{review.summary.styleCount}</dd>
          </dl>
          {review.summary.versionNameInUse && (
            <p className="error" role="alert">
              {t("styleImportVersionNameInUse")}
            </p>
          )}
          {refreshed && <output>{t("styleImportReviewRefreshed")}</output>}
          {review.summary.previousVersion && !review.summary.previousSourceAvailable && (
            <p>{t("styleImportPreviousSourceMissing")}</p>
          )}
          {review.summary.conflicts.length > 0 && (
            <StyleImportConflicts
              conflicts={review.summary.conflicts}
              choices={choices}
              onChoose={(key, choice) => setChoices((current) => ({ ...current, [key]: choice }))}
            />
          )}
          <StyleImportContents guidelineId={guidelineId} preview={review.summary} />
          <button
            type="button"
            className={`${secondaryButton} justify-self-start`}
            onClick={() => {
              setDraft(review.body)
              setReview(undefined)
            }}
          >
            {t("styleImportChangeFile")}
          </button>
        </>
      ) : (
        <>
          <p>{t("styleImportHelp")}</p>
          <label>
            <FieldLabel required={!draft}>{t("styleImportFile")}</FieldLabel>
            <input type="file" name="file" accept=".xml,.pdf,application/xml,application/pdf" required={!draft} />
          </label>
          {draft && <p className="hint wrap-anywhere">{draft.file.name}</p>}
          <label>
            {t("versionName")}
            <input name="label" maxLength={80} defaultValue={draft?.label} />
          </label>
          <label>
            {t("styleImportEdition")}
            <input name="edition" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} defaultValue={draft?.edition} />
          </label>
          <p className="hint">{t("styleImportEditionHelp")}</p>
        </>
      )}
    </EditDialog>
  )
}
