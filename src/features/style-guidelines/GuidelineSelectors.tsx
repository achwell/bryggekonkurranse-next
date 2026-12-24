import type { StyleGuidelineSummary, StyleVersionSummary } from "@/api/generated/types.gen"
import { t } from "@/i18n/messages"
import { dangerButton, secondaryButton } from "@/shared/buttonStyles"
import { inputBox } from "@/shared/forms/EditDialog"
import type { VersionSnapshot } from "@/types"

import type { StyleGuidelineAdminAction } from "./StyleGuidelineAdminDialog"

export const GuidelineSelectors = ({
  guidelines,
  guideline,
  guidelineId,
  selectedVersion,
  snapshot,
  isAdmin,
  onSelect,
  onNoticeClear,
  onEdit,
}: {
  guidelines: StyleGuidelineSummary[]
  guideline?: StyleGuidelineSummary & { versions: StyleVersionSummary[] }
  guidelineId: string
  selectedVersion?: StyleVersionSummary
  snapshot?: VersionSnapshot
  isAdmin: boolean
  onSelect: (guidelineId: string, versionId?: string, style?: string) => void
  onNoticeClear: () => void
  onEdit: (action: StyleGuidelineAdminAction) => void
}) => (
  <div className="grid gap-4 rounded-lg border border-line-subtle p-4 sm:grid-cols-2 sm:p-5">
    <div className="min-w-0">
      <label>
        {t("collection")}{" "}
        <select
          className={inputBox}
          value={guidelines.some((item) => item.id === guidelineId) ? guidelineId : ""}
          onChange={(event) => {
            onNoticeClear()
            onSelect(event.target.value)
          }}
        >
          <option value="" disabled>
            {t("selectACollection")}
          </option>
          {guidelines.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
              {item.isDefault ? t("default") : ""}
            </option>
          ))}
        </select>
      </label>
      {isAdmin && guideline && (
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            className={secondaryButton}
            type="button"
            onClick={() => onEdit({ kind: "editGuideline", guideline })}
          >
            {t("editCollection")}
          </button>
          {!guideline.isDefault && (
            <button className={secondaryButton} type="button" onClick={() => onEdit({ kind: "setDefault", guideline })}>
              {t("setAsDefaultCollection")}
            </button>
          )}
          <button className={dangerButton} type="button" onClick={() => onEdit({ kind: "deleteGuideline", guideline })}>
            {t("deleteCollection")}
          </button>
        </div>
      )}
    </div>
    <div className="min-w-0">
      <label>
        {t("version")}{" "}
        <select
          className={inputBox}
          value={selectedVersion?.id ?? ""}
          disabled={!guideline?.versions.length}
          onChange={(event) => {
            onNoticeClear()
            onSelect(guidelineId, event.target.value)
          }}
        >
          <option value="" disabled>
            {guideline && guideline.versions.length === 0 ? t("noVersions") : t("selectAVersion")}
          </option>
          {guideline?.versions.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
              {item.isDefault ? t("default") : ""}
            </option>
          ))}
        </select>
      </label>
      {isAdmin && guideline && (
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            className={secondaryButton}
            onClick={() => onEdit({ kind: "createVersion", guideline, source: snapshot })}
          >
            {t("createVersion")}
          </button>
          <button
            type="button"
            className={secondaryButton}
            onClick={() => onEdit({ kind: "importVersion", guideline })}
          >
            {t("importStyleVersion")}
          </button>
          {selectedVersion && !selectedVersion.isDefault && (
            <button
              type="button"
              className={secondaryButton}
              onClick={() => onEdit({ kind: "setDefaultVersion", guideline, version: selectedVersion })}
            >
              {t("setAsDefaultVersion")}
            </button>
          )}
          {snapshot && (
            <>
              {selectedVersion && !selectedVersion.hasOriginalSource && (
                <button
                  type="button"
                  className={secondaryButton}
                  onClick={() => onEdit({ kind: "uploadSource", guideline, snapshot })}
                >
                  {t("styleSourceUpload")}
                </button>
              )}
              <button
                type="button"
                className={secondaryButton}
                onClick={() => onEdit({ kind: "editVersion", guideline, snapshot })}
              >
                {t("editVersion")}
              </button>
              <button
                type="button"
                className={dangerButton}
                onClick={() => onEdit({ kind: "deleteVersion", guideline, snapshot })}
              >
                {t("deleteVersion")}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  </div>
)
