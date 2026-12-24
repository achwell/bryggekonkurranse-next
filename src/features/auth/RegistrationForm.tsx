import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { ApiRequestError } from "@/api/client"
import { ProfileInputs } from "@/features/profile/ProfileInputs"
import { profileSchema, profileValues } from "@/features/profile/profileSchema"
import { t } from "@/i18n/messages"
import { primaryButton } from "@/shared/buttonStyles"
import { FormInput } from "@/shared/forms/FormInput"

import { localizedValidationError, passwordSchema } from "./localCredentials"
import { useRegisterAccountMutation, useRegisterOrganizationMutation } from "./sessionApi"

const registrationSchema = passwordSchema
  .extend({
    profile: profileSchema,
    emailConfirmation: z.string().trim().min(1, t("repeatEmail")),
    passwordConfirmation: z.string().min(1, t("repeatPassword")),
    organization: z
      .object({ name: z.string(), organizationNumber: z.string(), logoDataUrl: z.string().nullable() })
      .optional(),
  })
  .refine(({ profile, emailConfirmation }) => !emailConfirmation || profile.email === emailConfirmation, {
    path: ["emailConfirmation"],
    message: t("emailAddressesDoNotMatch"),
  })
  .refine(({ password, passwordConfirmation }) => !passwordConfirmation || password === passwordConfirmation, {
    path: ["passwordConfirmation"],
    message: t("passwordsDoNotMatch"),
  })

type Registration = z.infer<typeof registrationSchema>

type RegistrationFormProps = {
  onRegistered: () => void
  onCancel: () => void
  organizationRegistration?: boolean
}

export const RegistrationForm = ({
  onRegistered,
  onCancel,
  organizationRegistration = false,
}: RegistrationFormProps) => {
  const registerMutation = useRegisterAccountMutation()
  const registerOrganizationMutation = useRegisterOrganizationMutation()
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registrationSchema, { error: localizedValidationError }),
    defaultValues: {
      password: "",
      profile: profileValues(),
      emailConfirmation: "",
      passwordConfirmation: "",
      organization: { name: "", organizationNumber: "", logoDataUrl: null },
    },
  })

  const submit = async ({ profile, password, organization }: Registration) => {
    try {
      if (organizationRegistration) {
        if (!organization?.name.trim()) {
          setError("organization.name", { message: t("organizationNameRequired") }, { shouldFocus: true })
          return
        }
        if (!/^\d{9}$/.test(organization.organizationNumber)) {
          setError(
            "organization.organizationNumber",
            { message: t("organizationNumberMustHaveNineDigits") },
            { shouldFocus: true },
          )
          return
        }
        await registerOrganizationMutation.mutateAsync({
          body: {
            account: { profile, password },
            organization: { ...organization, name: organization.name.trim() },
          },
          throwOnError: true,
        })
      } else {
        await registerMutation.mutateAsync({ body: { profile, password }, throwOnError: true })
      }
      onRegistered()
    } catch (failure) {
      if (failure instanceof ApiRequestError && failure.status === 409) {
        if (organizationRegistration) setError("root", { message: t("organizationNameOrNumberAlreadyInUse") })
        else setError("profile.email", { message: t("thisEmailAddressIsAlreadyInUse") }, { shouldFocus: true })
      } else {
        const message =
          failure instanceof ApiRequestError && failure.status === 400
            ? t("checkTheProfileInformationAndPassword")
            : t("couldNotCreateTheAccountPleaseTryAgain")
        setError("root", { message })
      }
    }
  }

  return (
    <>
      <h1>{t(organizationRegistration ? "createOrganizationWithAdmin" : "createAccount")}</h1>
      <form className="grid gap-4" noValidate onSubmit={handleSubmit(submit)} aria-busy={isSubmitting}>
        {organizationRegistration && (
          <>
            <p className="hint">{t("youWillBeOrganizationAdministrator")}</p>
            <FormInput
              label={t("organizationName")}
              registration={register("organization.name", { onChange: () => clearErrors("organization.name") })}
              error={errors.organization?.name?.message}
              required
            />
            <FormInput
              label={t("organizationNumber")}
              registration={register("organization.organizationNumber", {
                onChange: (event) => {
                  event.target.value = event.target.value.replace(/\D/g, "").slice(0, 9)
                  clearErrors("organization.organizationNumber")
                },
              })}
              error={errors.organization?.organizationNumber?.message}
              inputMode="numeric"
              maxLength={9}
              required
            />
            <label className="grid gap-1">
              {t("organizationLogo")}
              <input
                type="file"
                accept="image/png,image/jpeg"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (!file) return
                  if (!new Set(["image/png", "image/jpeg"]).has(file.type) || file.size > 2 * 1024 * 1024) {
                    setError("root", { message: t("invalidOrganizationLogo") })
                    event.target.value = ""
                    return
                  }
                  const reader = new FileReader()
                  reader.onload = () => {
                    if (typeof reader.result === "string") {
                      setValue("organization.logoDataUrl", reader.result, { shouldDirty: true })
                      clearErrors("root")
                    }
                  }
                  reader.readAsDataURL(file)
                }}
              />
            </label>
          </>
        )}
        <ProfileInputs
          registerField={(key) =>
            register(`profile.${key}`, key === "email" ? { deps: "emailConfirmation" } : undefined)
          }
          errors={errors.profile ?? {}}
          namesInRow
        />
        <FormInput
          label={t("repeatEmail")}
          registration={register("emailConfirmation")}
          error={errors.emailConfirmation?.message}
          type="email"
          autoComplete="off"
          required
        />
        <FormInput
          label={t("password")}
          registration={register("password", { deps: "passwordConfirmation" })}
          error={errors.password?.message}
          type="password"
          autoComplete="new-password"
          aria-describedby="registration-password-help"
          required
        />
        {!errors.password &&
          passwordSchema.shape.password.minLength != null &&
          passwordSchema.shape.password.maxLength != null && (
            <p className="hint" id="registration-password-help">
              {t("passwordCharacterRange", {
                min: passwordSchema.shape.password.minLength,
                max: passwordSchema.shape.password.maxLength,
              })}
            </p>
          )}
        <FormInput
          label={t("repeatPassword")}
          registration={register("passwordConfirmation")}
          error={errors.passwordConfirmation?.message}
          type="password"
          autoComplete="new-password"
          required
        />
        {errors.root && (
          <p className="error" role="alert">
            {errors.root.message}
          </p>
        )}
        <button className={`${primaryButton} w-full`} disabled={isSubmitting}>
          {t("createAccount")}
        </button>
      </form>
      <button type="button" className="switch" disabled={isSubmitting} onClick={onCancel}>
        {t("backToSignIn")}
      </button>
    </>
  )
}
