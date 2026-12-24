import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { z } from "zod"

import { ApiRequestError } from "@/api/client"
import { zJudgeQualification } from "@/api/generated/zod.gen"
import { localizedValidationError } from "@/features/auth/localCredentials"
import { JudgeQualificationFields } from "@/features/judging/JudgeQualificationFields"
import { t } from "@/i18n/messages"
import { primaryButton } from "@/shared/buttonStyles"
import type { JudgeQualification, ProfileFields } from "@/types"

import { ProfileInputs } from "./ProfileInputs"
import { profileSchema, profileValues } from "./profileSchema"
import { useUpdateProfileMutation } from "./profileSettingsApi"

type ProfileFormProps = {
  profile: ProfileFields
  judgeQualifications?: JudgeQualification[]
  onSaved: () => Promise<void>
}

export const ProfileForm = ({ profile, judgeQualifications, onSaved }: ProfileFormProps) => {
  const updateMutation = useUpdateProfileMutation()
  const [saved, setSaved] = useState(false)
  const qualificationSchema = z.array(zJudgeQualification)
  const schema = profileSchema.extend({
    judge_qualifications:
      judgeQualifications === undefined
        ? qualificationSchema.optional()
        : qualificationSchema.min(1, t("selectAtLeastOneJudgeQualification")),
  })
  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema, { error: localizedValidationError }),
    values: { ...profileValues(profile), judge_qualifications: judgeQualifications },
  })

  const submit = async (values: z.output<typeof schema>) => {
    try {
      await updateMutation.mutateAsync({
        body: { ...values, judge_qualifications: values.judge_qualifications ?? [] },
        throwOnError: true,
      })
      await onSaved()
      reset()
      setSaved(true)
    } catch (failure) {
      if (failure instanceof ApiRequestError && failure.status === 409) {
        setError("email", { message: t("thisEmailAddressIsAlreadyInUse") }, { shouldFocus: true })
        return
      }
      const message =
        failure instanceof ApiRequestError && failure.status === 400
          ? t("checkTheProfileInformationBeforeSaving")
          : t("couldNotSaveTheProfilePleaseTryAgain")
      setError("root", { message })
    }
  }

  return (
    <>
      <form
        className="grid gap-4"
        noValidate
        onSubmit={handleSubmit(submit)}
        onChange={() => setSaved(false)}
        aria-busy={isSubmitting}
      >
        <ProfileInputs registerField={register} errors={errors} />
        {judgeQualifications !== undefined && (
          <Controller
            name="judge_qualifications"
            control={control}
            render={({ field }) => (
              <JudgeQualificationFields
                name={field.name}
                selected={field.value ?? []}
                onBlur={field.onBlur}
                onChange={field.onChange}
                error={errors.judge_qualifications?.message}
              />
            )}
          />
        )}
        {errors.root && (
          <p className="error" role="alert">
            {errors.root.message}
          </p>
        )}
        {saved && <output className="notice">{t("profileSaved")}</output>}
        <button className={`${primaryButton} w-full`} disabled={!isDirty || isSubmitting}>
          {t("saveProfile")}
        </button>
      </form>
    </>
  )
}
