import { zodResolver } from "@hookform/resolvers/zod"
import Link from "next/link"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { ApiRequestError } from "@/api/client"
import { zPasswordResetConfirmation, zPasswordResetRequest } from "@/api/generated/zod.gen"
import { useRouteSession } from "@/app/LegacyLayout"
import { paths } from "@/app/paths"
import { localizedValidationError } from "@/features/auth/localCredentials"
import { useConfirmPasswordResetMutation, useRequestPasswordResetMutation } from "@/features/auth/passwordResetApi"
import { t } from "@/i18n/messages"
import { primaryButton } from "@/shared/buttonStyles"
import { FormInput } from "@/shared/forms/FormInput"
import { useLocation, useNavigate } from "@/shared/nextRouterHooks"

const resetPassword = zPasswordResetConfirmation.extend({
  password: zPasswordResetConfirmation.shape.password.refine((value) => value.trim().length > 0, t("enterAPassword")),
})

const linkSent = t("ifThisEmailAddressIsRegisteredYouWillReceive")
const passwordResetFormSchema = (confirming: boolean, token: string | null) =>
  z.object({ email: z.string(), password: z.string(), confirmPassword: z.string() }).superRefine((values, context) => {
    const validation = confirming
      ? resetPassword.safeParse({ token, password: values.password }, { error: localizedValidationError })
      : zPasswordResetRequest.safeParse({ email: values.email.trim() }, { error: localizedValidationError })
    if (!validation.success) {
      for (const issue of validation.error.issues) {
        context.addIssue({ ...issue, path: issue.path.filter((path) => path !== "token") })
      }
    }
    if (confirming && values.password !== values.confirmPassword) {
      context.addIssue({ code: "custom", path: ["confirmPassword"], message: t("passwordsMustMatch") })
    }
  })

export const Component = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { refreshSession } = useRouteSession()
  const confirmResetMutation = useConfirmPasswordResetMutation()
  const requestResetMutation = useRequestPasswordResetMutation()
  const confirming = location.pathname === paths.resetPassword
  const token = new URLSearchParams(location.hash.slice(1)).get("token")
  const validToken = zPasswordResetConfirmation.shape.token.safeParse(token).success
  const [result, setResult] = useState<{ path: string; sent?: boolean }>()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(passwordResetFormSchema(confirming, token), { error: localizedValidationError }),
    defaultValues: { email: "", password: "", confirmPassword: "" },
  })
  const status = result?.path === location.pathname ? result : undefined

  const submit = async (values: { email: string; password: string; confirmPassword: string }) => {
    const path = location.pathname

    setResult(undefined)
    try {
      if (confirming && validToken) {
        const validation = resetPassword.parse(
          { token, password: values.password },
          { error: localizedValidationError },
        )
        await confirmResetMutation.mutateAsync({ body: validation, throwOnError: true })
        await refreshSession().catch(() => {})
        navigate(paths.login, {
          replace: true,
          state: { message: t("yourPasswordHasBeenChangedYouCanNowSign") },
        })
      } else if (!confirming) {
        const validation = zPasswordResetRequest.parse(
          { email: values.email.trim() },
          { error: localizedValidationError },
        )

        await requestResetMutation.mutateAsync({ body: validation, throwOnError: true })
        setResult({ path, sent: true })
      }
    } catch (failure) {
      if (confirming && failure instanceof ApiRequestError && failure.status === 400) {
        setError("root", { message: t("thisLinkIsInvalidOrHasExpiredRequestA") })
      } else if (!confirming && failure instanceof ApiRequestError && failure.status === 503) {
        setError("root", { message: t("passwordResetIsTemporarilyUnavailable") })
      } else {
        setError("root", { message: t("somethingWentWrongPleaseTryAgain") })
      }
    }
  }

  let formContent
  if (confirming) {
    formContent = (
      <>
        <FormInput
          label={t("newPassword")}
          type="password"
          autoComplete="new-password"
          required
          minLength={resetPassword.shape.password.minLength ?? undefined}
          maxLength={resetPassword.shape.password.maxLength ?? undefined}
          registration={register("password")}
          error={errors.password?.message}
        />
        {resetPassword.shape.password.minLength != null && (
          <p className="hint">{t("minimumCharacters", { count: resetPassword.shape.password.minLength })}</p>
        )}
        <FormInput
          label={t("repeatNewPassword")}
          type="password"
          autoComplete="new-password"
          required
          minLength={resetPassword.shape.password.minLength ?? undefined}
          maxLength={resetPassword.shape.password.maxLength ?? undefined}
          registration={register("confirmPassword")}
          error={errors.confirmPassword?.message}
        />
      </>
    )
  } else {
    formContent = (
      <FormInput
        label={t("emailAddress")}
        type="email"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        required
        maxLength={zPasswordResetRequest.shape.email.maxLength ?? undefined}
        registration={register("email")}
        error={errors.email?.message}
      />
    )
  }
  let pageContent
  if (confirming && !validToken) {
    pageContent = (
      <p className="error" role="alert">
        {t("thisLinkIsInvalidOrMissingRequestANew")}
      </p>
    )
  } else if (status?.sent) {
    pageContent = <output className="notice">{linkSent}</output>
  } else {
    pageContent = (
      <form className="grid gap-4" noValidate onSubmit={handleSubmit(submit)} aria-busy={isSubmitting}>
        {formContent}
        {errors.root && (
          <p className="error" role="alert">
            {errors.root.message}
          </p>
        )}
        <button className={`${primaryButton} w-full`} disabled={isSubmitting}>
          {confirming ? t("saveNewPassword") : t("sendPasswordResetLink")}
        </button>
      </form>
    )
  }
  return (
    <>
      <h1>{confirming ? t("chooseANewPassword") : t("forgotPassword")}</h1>
      {pageContent}
      <nav className="flex flex-wrap gap-x-4" aria-label={t("account")}>
        <Link className="switch" href={paths.login}>
          {t("backToSignIn")}
        </Link>
        {confirming && (
          <Link className="switch" href={paths.forgotPassword}>
            {t("requestANewLink")}
          </Link>
        )}
      </nav>
    </>
  )
}
