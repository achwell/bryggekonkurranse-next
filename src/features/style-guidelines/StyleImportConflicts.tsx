import type { StyleImportConflict } from "@/api/generated/types.gen"
import { t } from "@/i18n/messages"
import { formatStyleCode } from "@/shared/formatStyleCode"

export type ImportChoices = Record<string, "LOCAL" | "IMPORT">

const fieldLabels: Record<string, string> = {
  notes: t("description"),
  updatedNotes: t("changeNotes"),
  aroma: t("aroma"),
  look: t("appearance"),
  flavor: t("flavor"),
  mouthfeel: t("mouthfeelShort"),
  examples: t("examples"),
  og: t("originalGravityOg"),
  fg: t("finalGravityFg"),
  abv: t("alcohol"),
  ibu: t("bitternessIbu"),
  ebc: t("colorEbc"),
}

export const StyleImportConflicts = ({
  conflicts,
  choices,
  onChoose,
}: {
  conflicts: StyleImportConflict[]
  choices: ImportChoices
  onChoose: (key: string, choice: ImportChoices[string]) => void
}) => (
  <section className="grid gap-3">
    <h3 className="font-serif text-lg">{t("styleImportConflicts")}</h3>
    <p>{t("styleImportConflictHelp")}</p>
    {conflicts.map((conflict) => (
      <fieldset key={conflict.key} className="grid min-w-0 gap-2 rounded-lg border border-line-control p-3">
        <legend className="px-1 font-semibold">
          {formatStyleCode(conflict.categoryNumber, conflict.styleCode)} · {conflict.styleName} ·{" "}
          {fieldLabels[conflict.field] ?? conflict.field}
        </legend>
        <p className="whitespace-pre-line wrap-anywhere">
          <strong>{t("styleImportPreviousSource")}</strong> {conflict.source ?? "–"}
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {(["LOCAL", "IMPORT"] as const).map((choice) => (
            <label key={choice} className="min-w-0 rounded-md bg-surface-subtle p-3">
              <span className="flex items-center gap-2">
                <input
                  type="radio"
                  className="size-4! min-h-0! shrink-0 p-0!"
                  name={`import-${conflict.key}`}
                  value={choice}
                  checked={choices[conflict.key] === choice}
                  onChange={() => onChoose(conflict.key, choice)}
                />
                <strong>{t(choice === "LOCAL" ? "styleImportKeepLocal" : "styleImportUseFile")}</strong>
              </span>
              <span className="whitespace-pre-line wrap-anywhere">
                {(choice === "LOCAL" ? conflict.local : conflict.incoming) ?? "–"}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    ))}
  </section>
)
