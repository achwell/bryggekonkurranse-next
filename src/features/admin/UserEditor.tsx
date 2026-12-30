import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { z } from "zod"

import { ApiRequestError } from "@/api/client"
import { zJudgeQualification } from "@/api/generated/zod.gen"
import { localizedValidationError, passwordSchema } from "@/features/auth/localCredentials"
import { isSessionError } from "@/features/auth/sessionErrors"
import { JudgeQualificationFields } from "@/features/judging/JudgeQualificationFields"
import { ProfileInputs } from "@/features/profile/ProfileInputs"
import { profileSchema, profileValues } from "@/features/profile/profileSchema"
import { t } from "@/i18n/messages"
import { primaryButton, secondaryButton } from "@/shared/buttonStyles"
import { FormInput } from "@/shared/forms/FormInput"
import type { AdminUser } from "@/types"

import {
  useCreateAdminUserMutation,
  useSetAdminOrganizationMembershipMutation,
  useUpdateAdminUserMutation,
} from "./adminUserMutationsApi"
import { roleLabels } from "./roleLabels"

const roles = ["ADMIN", "ORGANIZER", "JUDGE"] as const
const credentials = z.object({ password: z.string() })
const fields = {
  profile: profileSchema,
  roles: z.array(z.enum(roles)),
  judgeQualifications: z.array(zJudgeQualification),
  organizationMember: z.boolean(),
}

type UserEditorProps = {
  user?: AdminUser
  onSaved: (message: string) => void
  onCancel: () => void
  onAccessLost: () => void
  organizationId: string
}

export const UserEditor = ({ user, onSaved, onCancel, onAccessLost, organizationId }: UserEditorProps) => {
  const createMutation = useCreateAdminUserMutation()
  const updateMutation = useUpdateAdminUserMutation()
  const membershipMutation = useSetAdminOrganizationMembershipMutation()
  const schema = (user ? credentials : passwordSchema).extend(fields)
  const {
    register,
    control,
    handleSubmit,
    setError,
    setFocus,
    setValue,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema, { error: localizedValidationError }),
    defaultValues: {
      password: "",
      profile: profileValues(user?.profile),
      roles: roles.filter((role) =>
        user?.organizations?.find((org) => org.id === organizationId)?.roles.includes(role),
      ),
      organizationMember: user?.organizations?.some((org) => org.id === organizationId) ?? true,
      judgeQualifications: user?.judgeQualifications?.length ? user.judgeQualifications : ["NOT_CERTIFIED" as const],
    },
  })

  useEffect(() => {
    setFocus("profile.first_name")
  }, [setFocus])

  const formRoles = useWatch({ control, name: "roles" })
  const organizationMember = useWatch({ control, name: "organizationMember" })

  const submit = async ({
    password,
    profile,
    roles,
    judgeQualifications,
    organizationMember,
  }: z.infer<typeof schema>) => {
    if (user && roles.includes("JUDGE") && judgeQualifications.length === 0) {
      setError("judgeQualifications", { message: t("selectAtLeastOneJudgeQualification") })
      return
    }
    try {
      if (user) {
        const selectedRoles = roles
        await updateMutation.mutateAsync({
          path: { id: user.id },
          body: {
            profile,
            roles: ["BREWER"],
            judgeQualifications: selectedRoles.includes("JUDGE") ? judgeQualifications : [],
          },
          throwOnError: true,
        })
        await membershipMutation.mutateAsync({
          organizationId,
          userId: user.id,
          roles: selectedRoles,
          member: organizationMember,
        })
      } else {
        await createMutation.mutateAsync({
          query: organizationId ? { organizationId } : undefined,
          body: { password, profile },
          throwOnError: true,
        })
      }
      onSaved(user ? t("userUpdated") : t("userCreated"))
    } catch (failure) {
      if (isSessionError(failure)) {
        onAccessLost()
        return
      }
      if (failure instanceof ApiRequestError) {
        if (failure.status === 409) {
          setError("profile.email", { message: t("thisEmailAddressIsAlreadyInUse") }, { shouldFocus: true })
          return
        }
        if (failure.status === 404) {
          setError("root", { message: t("thisUserNoLongerExists") })
          return
        }
      }
      setError("root", { message: t("couldNotSaveTheUserCheckTheInformationAnd") })
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} aria-busy={isSubmitting} noValidate>
      <h1>{user ? t("editNamedUser", { name: user.displayName }) : t("createUser")}</h1>
      <fieldset disabled={isSubmitting} className="grid min-w-0 gap-4">
        <ProfileInputs
          registerField={(key) => register(`profile.${key}`)}
          errors={errors.profile ?? {}}
          namesInRow={!user}
          setCity={(city) => setValue("profile.city", city, { shouldDirty: true, shouldValidate: true })}
        />
        {user && (
          <label className="inline-flex! w-fit items-center gap-2">
            <input type="checkbox" {...register("organizationMember")} />
            {t("memberOfOrganization")}
          </label>
        )}
        {user && (
          <fieldset disabled={!organizationMember} className="flex flex-wrap gap-4">
            <legend className="mb-2 font-semibold">{t("organizationRoles")}</legend>
            <Controller
              name="roles"
              control={control}
              render={({ field }) => (
                <>
                  {roles.map((role) => (
                    <label key={role} className="inline-flex! w-fit items-center gap-2">
                      <input
                        type="checkbox"
                        name={field.name}
                        value={role}
                        className="size-4! min-h-0! shrink-0 appearance-auto p-0!"
                        checked={field.value.includes(role)}
                        onBlur={field.onBlur}
                        onChange={(event) =>
                          field.onChange(
                            event.target.checked
                              ? roles.filter((item) => item === role || field.value.includes(item))
                              : field.value.filter((item) => item !== role),
                          )
                        }
                        disabled={false}
                      />
                      {roleLabels[role]}
                    </label>
                  ))}
                </>
              )}
            />
          </fieldset>
        )}
        {user && formRoles.includes("JUDGE") && (
          <Controller
            name="judgeQualifications"
            control={control}
            render={({ field }) => (
              <JudgeQualificationFields
                name={field.name}
                selected={field.value}
                onBlur={field.onBlur}
                onChange={field.onChange}
                error={errors.judgeQualifications?.message}
              />
            )}
          />
        )}
        {!user && (
          <FormInput
            label={t("password")}
            registration={register("password")}
            error={errors.password?.message}
            type="password"
            autoComplete="new-password"
            required
          />
        )}
        {errors.root && (
          <p className="error" role="alert">
            {errors.root.message}
          </p>
        )}
        <div className="flex flex-wrap gap-3 pt-2">
          <button type="submit" className={primaryButton} disabled={!!user && !isDirty}>
            {user ? t("saveChanges") : t("createUser")}
          </button>
          <button type="button" className={secondaryButton} onClick={onCancel}>
            {t("cancel")}
          </button>
        </div>
      </fieldset>
    </form>
  )
}
