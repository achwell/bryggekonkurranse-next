import { useId } from "react"
import type { InputHTMLAttributes } from "react"
import type { UseFormRegisterReturn } from "react-hook-form"

import { FieldLabel } from "./FieldLabel"

type FormInputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  registration: UseFormRegisterReturn
}

export const FormInput = ({ label, error, registration, ...input }: FormInputProps) => {
  const errorId = useId()
  const describedBy = [input["aria-describedby"], error ? errorId : undefined].filter(Boolean).join(" ") || undefined
  return (
    <>
      <label>
        <FieldLabel required={input.required}>{label}</FieldLabel>
        <input {...input} {...registration} aria-invalid={!!error} aria-describedby={describedBy} />
      </label>
      {error && (
        <p className="error" role="alert" id={errorId}>
          {error}
        </p>
      )}
    </>
  )
}
