import { useState } from "react"

import { t } from "@/i18n/messages"
import { inputBox, InputError, textValue } from "@/shared/forms/EditDialog"
import { FieldLabel } from "@/shared/forms/FieldLabel"
import { useIsMobile } from "@/shared/useIsMobile"
import type {
  CompletedJudgeSheet,
  JudgeQualification,
  JudgeSheet,
  SampleBody,
  SampleCarbonation,
  SampleClarity,
  SampleColor,
  SampleContainer,
  SampleFill,
  StyleProfileData,
} from "@/types"

import {
  bodyLabels,
  carbonationLabels,
  clarityLabels,
  colorLabels,
  containerLabels,
  criteria,
  fillLabels,
} from "./judgeSheetOptions"

export const readJudgeSheet = (form: FormData): JudgeSheet => {
  const readCriterion = (key: (typeof criteria)[number]["key"]) => {
    const criterion = criteria.find((item) => item.key === key)!
    const description = textValue(form, `${key}Description`)
    if (!description)
      throw new InputError(t("criterionCommentRequired", { criterion: criterion.label.toLocaleLowerCase() }))
    const score = Number(textValue(form, `${key}Score`))
    const deduction = textValue(form, `${key}Deduction`)
    const requiresDeduction = key === "aroma" || key === "flavor"
    if (requiresDeduction && score < criterion.maximum && !deduction) {
      throw new InputError(t("criterionDeductionRequired", { criterion: criterion.label.toLocaleLowerCase() }))
    }
    return { score, description, deduction: deduction || null }
  }
  return {
    qualification: textValue(form, "qualification") as JudgeQualification,
    container: textValue(form, "container") as SampleContainer,
    fill: textValue(form, "fill") as SampleFill,
    containerComment: textValue(form, "containerComment") || null,
    aroma: readCriterion("aroma"),
    appearance: readCriterion("appearance"),
    color: textValue(form, "color") as SampleColor,
    clarity: textValue(form, "clarity") as SampleClarity,
    particles: form.has("particles"),
    flavor: readCriterion("flavor"),
    mouthfeel: readCriterion("mouthfeel"),
    body: textValue(form, "body") as SampleBody,
    carbonation: textValue(form, "carbonation") as SampleCarbonation,
  }
}

const selectField = (name: string, label: string, labels: Record<string, string>, value?: string) => (
  <label>
    <FieldLabel required>{label}</FieldLabel>
    <select name={name} className={inputBox} defaultValue={value ?? ""} required>
      <option value="">{t("select")}</option>
      {Object.entries(labels).map(([key, text]) => (
        <option key={key} value={key}>
          {text}
        </option>
      ))}
    </select>
  </label>
)

const commentField = (
  name: string,
  label: string,
  value?: string | null,
  required = false,
  guidance?: string | null,
  source?: string | null,
) => (
  <div className="grid gap-1">
    <label htmlFor={`judge-${name}`}>
      <FieldLabel required={required}>{label}</FieldLabel>
    </label>
    {guidance?.trim() && (
      <details className="mt-3 mb-2 rounded-lg border border-line-subtle bg-surface-subtle/50 px-3 py-2 text-sm">
        <summary className="cursor-pointer font-medium text-slate-600" id={`${name}-style-guidance`}>
          {t("beerStyleDescription")}
          {source && ` · ${source}`}
        </summary>
        <p className="mt-2 break-words whitespace-pre-wrap text-accent-strong">{guidance.trim()}</p>
      </details>
    )}
    <textarea
      id={`judge-${name}`}
      name={name}
      aria-describedby={guidance?.trim() ? `${name}-style-guidance` : undefined}
      className={inputBox}
      rows={3}
      maxLength={8000}
      required={required}
      defaultValue={value ?? ""}
    />
  </div>
)

const group = "grid gap-3 rounded-xl border border-line-subtle p-3"

export const JudgeSheetGuide = () => (
  <aside
    aria-label={t("judgingGuide")}
    className="grid min-w-0 gap-3 self-start lg:sticky lg:top-0 lg:max-h-[calc(100dvh-8rem)] lg:overflow-y-auto"
  >
    <details className={group}>
      <summary className="cursor-pointer font-semibold">{t("intensityTermsForAromaAndFlavor")}</summary>
      <dl className="mt-2 grid gap-1 text-sm">
        {[
          [t("none"), t("belowTheDetectionThreshold")],
          [t("low"), t("barelyDetectable")],
          [t("noticeable"), t("clearEnoughToInfluenceTheAromaOrFlavor")],
          [t("distinct"), t("playsAnImportantRoleInTheAromaOrFlavor")],
          [t("strong"), t("aDefiningPartOfTheAromaOrFlavor")],
          [t("dominant"), t("masksOtherAromasOrFlavors")],
        ].map(([term, meaning]) => (
          <div key={term}>
            <dt className="font-semibold">{term}</dt>
            <dd>{meaning}</dd>
          </div>
        ))}
      </dl>
    </details>
    <details className={group}>
      <summary className="cursor-pointer font-semibold">{t("glossary")}</summary>
      <dl className="mt-2 grid gap-1 text-sm">
        {[
          [t("acetaldehyde"), t("greenApplesOftenAYeastByProduct")],
          [t("alcohol"), t("ethanolAndHigherAlcoholsMayFeelWarming")],
          [t("astringent"), t("aDryingPuckeringMouthfeel")],
          [t("diacetyl"), t("butterOrButterscotchMayComeFromYeastOrInfection")],
          [t("dms"), t("aSweetCornOrCabbageCharacter")],
          [t("phenolic"), t("forExampleMedicinalPlasticSmokeOrClove")],
          [t("esters"), t("fruitNotesSuchAsBananaPearOrTropicalFruit")],
          [t("yeast"), t("characterFromYeastInTheBeerOrFromBroken")],
          [t("chlorophenolic"), t("medicinalCharacterThatCanAriseFromAReactionBetween")],
          [t("lightstruck"), t("aSkunkyCharacterCausedByExposureToLight")],
          [t("solvent"), t("acetoneOrPaintThinnerNotesForExampleFromHigher")],
          [t("metallic"), t("notesOfCoinsTinOrBlood")],
          [t("oxidized"), t("forExampleWetCardboardStaleNotesOrSherry")],
          [t("salty"), t("mayBeCausedByExcessiveSaltsInTheBrewing")],
          [t("sourOrTart"), t("notesOfLemonVinegarOrLacticAcidForExample")],
          [t("sulfur"), t("forExampleRottenEggsOrStruckMatches")],
        ].map(([term, meaning]) => (
          <div key={term}>
            <dt className="font-semibold">{term}</dt>
            <dd>{meaning}</dd>
          </div>
        ))}
      </dl>
    </details>
    <details className={group}>
      <summary className="cursor-pointer font-semibold">{t("scoreGuide")}</summary>
      <ul className="mt-2 grid gap-1 text-sm">
        <li>{t("score4450ExceptionallyStyleAccurate")}</li>
        <li>{t("score3543StyleAccurate")}</li>
        <li>{t("score2834AcceptableButNeedsImprovement")}</li>
        <li>{t("score2027PoorStyleAccuracy")}</li>
        <li>{t("score019ProblematicOrDefective")}</li>
      </ul>
    </details>
  </aside>
)

export const JudgeSheetFields = ({
  sheet,
  styleProfile,
  styleProfileSource,
}: {
  sheet?: CompletedJudgeSheet | null
  styleProfile?: StyleProfileData | null
  styleProfileSource?: string | null
}) => {
  const saved = sheet?.assessment
  const isMobile = useIsMobile()
  const [step, setStep] = useState(0)
  const [scores, setScores] = useState(() => criteria.map(({ key }) => saved?.[key].score?.toString() ?? ""))
  const total = scores.every(Boolean) ? scores.reduce((sum, score) => sum + Number(score), 0) : null
  const stepLabels = [t("container"), ...criteria.map(({ label }) => label)]
  return (
    <>
      {isMobile && (
        <section
          className="grid gap-2 rounded-xl border border-line-subtle bg-white p-3"
          aria-label={t("judgingProgress")}
        >
          <div className="flex items-center justify-between gap-3">
            <p className="font-semibold" aria-live="polite">
              {t("stepOf", { step: step + 1, total: stepLabels.length })}: {stepLabels[step]}
            </p>
            <output className="font-semibold" aria-live="polite">
              {t("totalScoreValue", { score: total === null ? "–" : total, maximum: 50 })}
            </output>
          </div>
          <progress className="h-2 w-full accent-[var(--color-accent)]" max={stepLabels.length} value={step + 1}>
            {step + 1}/{stepLabels.length}
          </progress>
        </section>
      )}
      <fieldset className={`${group}${isMobile && step !== 0 ? " hidden" : ""}`}>
        <legend className="px-1 font-semibold">{t("container")}</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {selectField("container", t("type"), containerLabels, saved?.container)}
          {selectField("fill", t("fillLevel"), fillLabels, saved?.fill)}
        </div>
        {commentField("containerComment", t("commentOnDefects"), saved?.containerComment)}
      </fieldset>
      <p className={isMobile && step !== 0 ? "hidden" : "hint"}>
        {t("giveConstructiveCommentsForEveryCriterionAndExplainAny")}
      </p>
      {criteria.map(({ key, label, maximum, prompt }, index) => (
        <fieldset key={key} className={`${group}${isMobile && step !== index + 1 ? " hidden" : ""}`}>
          <legend className="px-1 font-semibold">{t("criterionPoints", { criterion: label, maximum })}</legend>
          {key === "appearance" && (
            <div className="grid items-start gap-3 sm:grid-cols-2">
              {selectField("color", t("color"), colorLabels, saved?.color)}
              <div className="grid gap-1">
                {selectField("clarity", t("clarity"), clarityLabels, saved?.clarity)}
                <label className="inline-flex! min-h-8 w-fit cursor-pointer flex-nowrap items-center gap-2">
                  <input
                    type="checkbox"
                    name="particles"
                    className="size-4! min-h-0! shrink-0 p-0!"
                    defaultChecked={saved?.particles}
                  />
                  {t("particles")}
                </label>
              </div>
            </div>
          )}
          {key === "mouthfeel" && (
            <div className="grid gap-3 sm:grid-cols-2">
              {selectField("body", t("body"), bodyLabels, saved?.body)}
              {selectField("carbonation", t("carbonation"), carbonationLabels, saved?.carbonation)}
            </div>
          )}
          {commentField(
            `${key}Description`,
            prompt,
            saved?.[key].description,
            true,
            styleProfile?.[key === "appearance" ? "look" : key],
            styleProfileSource,
          )}
          <label className="max-w-48">
            <FieldLabel required>{t("scoreRange", { maximum })}</FieldLabel>
            <input
              name={`${key}Score`}
              type="number"
              min="0"
              max={maximum}
              step="1"
              required
              value={scores[index]}
              onChange={(event) => {
                const value = event.target.value
                setScores((previous) => previous.map((score, i) => (i === index ? value : score)))
              }}
            />
          </label>
          {(key === "aroma" || key === "flavor") &&
            commentField(
              `${key}Deduction`,
              t("reasonForDeduction"),
              saved?.[key].deduction,
              scores[index] !== "" && Number(scores[index]) < maximum,
            )}
        </fieldset>
      ))}
      {isMobile && (
        <div className="flex justify-between gap-3">
          <button
            type="button"
            className="min-h-11 rounded-md border border-line-control px-3"
            disabled={step === 0}
            onClick={() => setStep((current) => Math.max(0, current - 1))}
          >
            {t("previousStep")}
          </button>
          {step < stepLabels.length - 1 && (
            <button
              type="button"
              className="min-h-11 rounded-md bg-malt-300 px-3 font-semibold"
              onClick={() => setStep((current) => Math.min(stepLabels.length - 1, current + 1))}
            >
              {t("nextStep")}
            </button>
          )}
        </div>
      )}
      {!isMobile && (
        <output className="font-semibold">
          {t("totalScoreValue", { score: total === null ? "–" : total, maximum: 50 })}
        </output>
      )}
    </>
  )
}
