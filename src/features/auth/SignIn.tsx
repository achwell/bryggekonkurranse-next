import { zodResolver } from "@hookform/resolvers/zod"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { ApiRequestError } from "@/api/client"
import { paths } from "@/app/paths"
import { localizedValidationError } from "@/features/auth/localCredentials"
import { useLoginMutation } from "@/features/auth/sessionApi"
import { t } from "@/i18n/messages"
import { primaryButton } from "@/shared/buttonStyles"
import { FormInput } from "@/shared/forms/FormInput"
import { useLocation } from "@/shared/nextRouterHooks"

const signInSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
})
type SignInValues = z.infer<typeof signInSchema>

type SignInProps = {
  checkingSession: boolean
  refreshSession: () => Promise<void>
}

export const SignIn = ({ checkingSession, refreshSession }: SignInProps) => {
  const { state } = useLocation()
  const message = typeof state?.message === "string" ? state.message : null
  const loginMutation = useLoginMutation()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema, { error: localizedValidationError }),
    defaultValues: { email: "", password: "" },
  })
  const busy = checkingSession || isSubmitting

  const submit = async (credentials: SignInValues) => {
    try {
      await loginMutation.mutateAsync({ body: credentials, throwOnError: true })
      await refreshSession()
    } catch (failure) {
      setError("root", {
        message:
          failure instanceof ApiRequestError && failure.status === 401
            ? t("incorrectEmailAddressOrPassword")
            : t("somethingWentWrongPleaseTryAgain"),
      })
    }
  }

  return (
    <>
      <h1>{t("signIn")}</h1>
      <form className="grid gap-4" noValidate onSubmit={handleSubmit(submit)} aria-busy={busy}>
        <FormInput
          label={t("emailAddress")}
          type="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          registration={register("email")}
          error={errors.email?.message}
        />
        <FormInput
          label={t("password")}
          type="password"
          required
          autoComplete="current-password"
          registration={register("password")}
          error={errors.password?.message}
        />
        {errors.root && (
          <p className="error" role="alert">
            {errors.root.message}
          </p>
        )}
        {message && <output className="notice">{message}</output>}
        <button className={`${primaryButton} w-full`} disabled={busy}>
          {t("signIn")}
        </button>
      </form>
      <nav className="flex flex-wrap gap-x-4" aria-label={t("account")}>
        <Link className="switch" href={paths.forgotPassword}>
          {t("forgotPassword")}
        </Link>
        <Link className="switch" href={paths.registration}>
          {t("createAnAccount")}
        </Link>
        <Link className="switch" href={paths.createOrganization}>
          {t("createOrganizationWithAdmin")}
        </Link>
        <Link className="switch" href={`${paths.home}#demo-login`}>
          {t("demoLogin")}
        </Link>
      </nav>
    </>
  )
}
