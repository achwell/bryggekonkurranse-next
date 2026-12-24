import clsx from "clsx"
import { type ReactNode, type SubmitEvent, useEffect, useId, useRef, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { ApiRequestError } from "@/api/client"
import { localizedValidationError } from "@/features/auth/localCredentials"
import { isSessionError } from "@/features/auth/sessionErrors"
import { t } from "@/i18n/messages"
import { dangerButton, primaryButton, secondaryButton } from "@/shared/buttonStyles"

export class InputError extends Error {}

const errorMessage = (failure: unknown, conflictMessage?: string) => {
  if (failure instanceof InputError) return failure.message
  if (isSessionError(failure)) return t("youNoLongerHavePermissionToMakeThisChange")
  if (failure instanceof ApiRequestError) {
    switch (failure.status) {
      case 400:
        return t("checkTheFieldsAndTryAgain")
      case 404:
        return t("thisItemNoLongerExistsCloseTheFormAnd")
      case 409:
        return conflictMessage ?? t("thisNameOrVersionNameIsAlreadyInUse")
      case 412:
        return t("theVersionHasChangedSinceYouOpenedTheForm")
    }
  }
  return t("couldNotSaveTheChangePleaseTryAgain")
}

export const inputBox = "form-control"

type NativeFormValues = Record<string, unknown>

type NativeControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

const controls = (form: HTMLFormElement): NativeControl[] =>
  [...form.elements].filter(
    (element): element is HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement =>
      (element instanceof HTMLInputElement ||
        element instanceof HTMLSelectElement ||
        element instanceof HTMLTextAreaElement) &&
      !!element.name &&
      !element.disabled,
  )

const fieldsFromForm = (form: HTMLFormElement) => {
  const grouped = new Map<string, NativeControl[]>()
  for (const element of controls(form)) {
    const group = grouped.get(element.name) ?? []
    group.push(element)
    grouped.set(element.name, group)
  }

  const fields = [...grouped].map(([name, elements]) => {
    const inputs = elements.filter((element): element is HTMLInputElement => element instanceof HTMLInputElement)
    const type = inputs[0]?.type
    const required = elements.some((element) => element.required)
    let value: unknown
    let schema: z.ZodType
    if (type === "checkbox") {
      value =
        inputs.length > 1 ? inputs.filter((input) => input.checked).map((input) => input.value) : inputs[0]?.checked
      if (inputs.length > 1) schema = z.array(z.string()).min(required ? 1 : 0)
      else if (required) schema = z.literal(true)
      else schema = z.boolean()
    } else if (type === "radio") {
      value = inputs.find((input) => input.checked)?.value ?? ""
      schema = required ? z.string().min(1) : z.string()
    } else {
      const element = elements[0]
      if (elements.length > 1) value = elements.map((item) => item.value)
      else if (element instanceof HTMLSelectElement && element.multiple) {
        value = [...element.selectedOptions].map((option) => option.value)
        schema = z.array(z.string()).min(required ? 1 : 0)
        return { name, value, schema }
      } else value = element.value

      schema = z.string()
      if (element instanceof HTMLInputElement && element.type === "email") {
        schema = required ? z.email() : z.email().or(z.literal(""))
      } else if (element instanceof HTMLInputElement && element.type === "number") {
        const min = element.min === "" ? undefined : Number(element.min)
        const max = element.max === "" ? undefined : Number(element.max)
        const step = element.step === "" || element.step === "any" ? undefined : Number(element.step)
        schema = z.string().refine((item) => {
          if (!item) return !required
          const number = Number(item)
          if (!Number.isFinite(number) || (min !== undefined && number < min) || (max !== undefined && number > max))
            return false
          if (step === undefined) return true
          const base = min ?? 0
          return Math.abs((number - base) / step - Math.round((number - base) / step)) < 1e-8
        })
      }

      const maxLength = elements
        .map((item) => ("maxLength" in item ? item.maxLength : -1))
        .find((length) => length >= 0)
      const minLength = elements
        .map((item) => ("minLength" in item ? item.minLength : -1))
        .find((length) => length >= 0)
      const pattern = element instanceof HTMLInputElement ? element.pattern : ""
      if (required) schema = schema.pipe(z.string().trim().min(1))
      if (minLength !== undefined && minLength > 0) {
        const lengthSchema = z.string().min(minLength)
        schema = required ? schema.pipe(lengthSchema) : schema.pipe(lengthSchema.or(z.literal("")))
      }
      if (maxLength !== undefined && maxLength >= 0) schema = schema.pipe(z.string().max(maxLength))
      if (pattern) {
        const patternSchema = z.string().regex(new RegExp(`^(?:${pattern})$`))
        schema = required ? schema.pipe(patternSchema) : schema.pipe(patternSchema.or(z.literal("")))
      }
    }
    return { name, value, schema }
  })
  return {
    values: Object.fromEntries(fields.map(({ name, value }) => [name, value])) as NativeFormValues,
    schema: z.object(Object.fromEntries(fields.map(({ name, schema }) => [name, schema]))),
  }
}

type EditDialogProps = {
  title: string
  submitLabel?: string
  destructive?: boolean
  conflictMessage?: string
  ready?: boolean
  wide?: boolean
  children: ReactNode
  onSubmit: (data: FormData) => Promise<void | false>
  onClose: () => void
}

export const EditDialog = ({
  title,
  submitLabel = t("save"),
  destructive,
  conflictMessage,
  ready = true,
  wide = false,
  children,
  onSubmit,
  onClose,
}: EditDialogProps) => {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const form = useRef<HTMLFormElement>(null)
  const {
    register,
    reset,
    setError: setFieldError,
    clearErrors,
    getFieldState,
    formState: { errors: fieldErrors },
  } = useForm<NativeFormValues>()

  useEffect(() => {
    const element = dialog.current
    if (element && !element.open) element.showModal()
  }, [])

  useEffect(() => {
    const element = form.current
    if (!element) return
    const registered = new Map<Element, () => void>()
    const attach = () => {
      let addedControl = false
      for (const control of controls(element)) {
        if (registered.has(control)) continue
        const registration = register(control.name)
        registration.ref(control)
        registered.set(control, () => registration.ref(null))
        addedControl = true
      }
      if (addedControl) reset(fieldsFromForm(element).values)
    }
    attach()
    const observer = new MutationObserver(attach)
    observer.observe(element, { childList: true, subtree: true })
    return () => {
      observer.disconnect()
      registered.forEach((cleanup) => cleanup())
    }
  }, [register, reset])

  useEffect(() => {
    const element = form.current
    if (!element) return

    const grouped = new Map<string, NativeControl[]>()
    for (const control of controls(element)) {
      const group = grouped.get(control.name) ?? []
      group.push(control)
      grouped.set(control.name, group)
    }

    for (const [name, group] of grouped) {
      const errorId = `${titleId}-error-${encodeURIComponent(name)}`
      const message = getFieldState(name).error?.message
      const errorElement = document.getElementById(errorId)
      const visibleControls = group.map((control) =>
        control instanceof HTMLInputElement && control.type === "hidden"
          ? (control.parentElement?.querySelector<NativeControl>('input:not([type="hidden"]), select, textarea') ??
            control)
          : control,
      )

      for (const control of visibleControls) {
        control.setAttribute("aria-invalid", message ? "true" : "false")
        const descriptions = new Set((control.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean))
        if (message) descriptions.add(errorId)
        else descriptions.delete(errorId)
        if (descriptions.size) control.setAttribute("aria-describedby", [...descriptions].join(" "))
        else control.removeAttribute("aria-describedby")
      }

      if (!message) {
        errorElement?.remove()
        continue
      }

      const target = group[0]
      let anchor: Element | null
      if (target instanceof HTMLInputElement && target.type === "hidden") anchor = target.parentElement
      else if (group.length > 1) anchor = target.closest("fieldset")
      else anchor = target.closest("label") ?? target.parentElement
      if (!anchor) continue

      const inlineError = errorElement ?? document.createElement("p")
      inlineError.id = errorId
      inlineError.className = "error field-error"
      inlineError.setAttribute("role", "alert")
      inlineError.textContent = message
      if (inlineError.parentElement !== anchor) anchor.after(inlineError)
      else if (anchor.nextElementSibling !== inlineError) anchor.after(inlineError)
    }
  }, [fieldErrors, getFieldState, titleId])

  const dismiss = () => {
    dialog.current?.close()
    onClose()
  }

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting || !ready) return
    const currentForm = event.currentTarget
    clearErrors()
    setError("")
    const fields = fieldsFromForm(currentForm)
    const validation = fields.schema.safeParse(fields.values, {
      error: localizedValidationError,
    })
    if (!validation.success) {
      for (const issue of validation.error.issues) {
        const name = issue.path.map(String).join(".")
        if (name && !getFieldState(name).error) {
          setFieldError(name, { type: "validation", message: issue.message })
        }
      }
      return
    }

    const data = new FormData(currentForm)
    setSubmitting(true)
    try {
      if ((await onSubmit(data)) === false) {
        setSubmitting(false)
        return
      }
      currentForm.closest("dialog")?.close()
      onClose()
    } catch (failure) {
      setError(errorMessage(failure, conflictMessage))
      setSubmitting(false)
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      className={clsx(
        "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-auto rounded-lg border border-line-subtle bg-white p-5 text-ink shadow-xl backdrop:bg-ink/45 sm:p-8",
        {
          "max-w-6xl": wide,
          "max-w-2xl": !wide,
        },
      )}
      onCancel={(event) => {
        event.preventDefault()
        if (!submitting) dismiss()
      }}
    >
      <form ref={form} noValidate onChange={() => clearErrors()} onSubmit={submit} aria-busy={submitting}>
        <h2 className="mb-5 font-serif text-2xl" id={titleId}>
          {title}
        </h2>
        <fieldset disabled={submitting} className="grid min-w-0 gap-4">
          {children}
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <div className="flex flex-wrap gap-3 pt-2">
            <button disabled={!ready} className={destructive ? dangerButton : primaryButton}>
              {submitLabel}
            </button>
            <button type="button" className={secondaryButton} onClick={dismiss}>
              {t("cancel")}
            </button>
          </div>
        </fieldset>
      </form>
    </dialog>
  )
}

export const textValue = (data: FormData, name: string) => String(data.get(name) ?? "").trim()

export const nameValue = (data: FormData, field: string) => {
  const name = textValue(data, field)
  if (!name) throw new InputError(t("enterAName"))
  return name
}
