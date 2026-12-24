// noinspection ES6UnusedImports

import { useEffect, useId, useRef, useState } from "react"
import { DayPicker } from "react-day-picker"
import { enGB, nb } from "react-day-picker/locale"

import "react-day-picker/style.css"

import { getLanguage } from "@/i18n/language"
import { t } from "@/i18n/messages"

import { FieldLabel } from "./FieldLabel"

const parseDate = (value: string, separator: string) => {
  const parts = value.split(separator)
  if (parts.length !== 3 || !/^\d{2}$/.test(parts[0]) || !/^\d{2}$/.test(parts[1]) || !/^\d{4}$/.test(parts[2])) return
  const [day, month, year] = parts.map(Number)
  if (year < 1) return
  const date = new Date(0)
  date.setHours(12, 0, 0, 0)
  date.setFullYear(year, month - 1, day)
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return
  return date
}

const isoDate = (date: Date) =>
  `${String(date.getFullYear()).padStart(4, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`

const displayDate = (date: string, separator: string) => {
  const parts = date.split("-")
  return parts.length === 3 ? [parts[2], parts[1], parts[0]].join(separator) : date
}

type DateInputProps = {
  label: string
  name: string
  defaultValue?: string
  resetKey?: string
  required?: boolean
  disabled?: boolean
  className?: string
}

export const DateInput = ({
  label,
  name,
  defaultValue = "",
  resetKey = "",
  required,
  disabled = false,
  className,
}: DateInputProps) => {
  const language = getLanguage()
  const separator = language === "nb" ? "." : "/"
  const [textState, setTextState] = useState(() => ({ resetKey, text: displayDate(defaultValue, separator) }))
  const text = textState.resetKey === resetKey ? textState.text : displayDate(defaultValue, separator)
  const selected = parseDate(text, separator)
  const [monthState, setMonthState] = useState(() => ({ resetKey, month: selected ?? new Date() }))
  const month = monthState.resetKey === resetKey ? monthState.month : (selected ?? monthState.month)
  const [open, setOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const inputId = useId()

  useEffect(() => {
    inputRef.current?.setCustomValidity(text && !selected ? t("invalidDate") : "")
  }, [text, selected])

  useEffect(() => {
    if (!open) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      event.preventDefault()
      event.stopPropagation()
      setOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener("keydown", closeOnEscape, true)
    return () => document.removeEventListener("keydown", closeOnEscape, true)
  }, [open])

  const update = (value: string) => {
    const date = parseDate(value, separator)
    inputRef.current?.setCustomValidity(value && !date ? t("invalidDate") : "")
    setTextState({ resetKey, text: value })
    if (date) setMonthState({ resetKey, month: date })
  }

  return (
    <div className={className}>
      <label htmlFor={inputId}>
        <FieldLabel required={required}>{label}</FieldLabel>
      </label>
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          id={inputId}
          value={text}
          onChange={(event) => update(event.target.value)}
          required={required}
          disabled={disabled}
          placeholder={t("dateFormatHint")}
        />
        <button
          ref={buttonRef}
          type="button"
          className="flex min-h-11 shrink-0 items-center justify-center rounded-lg border border-line-control px-3 text-accent-strong hover:bg-surface-subtle"
          aria-label={`${t("datePicker")}: ${label}`}
          aria-expanded={open}
          disabled={disabled}
          onClick={() => setOpen(!open)}
        >
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M7 3v4M17 3v4M3 10h18" />
          </svg>
        </button>
      </div>
      <input
        type="hidden"
        name={name}
        value={selected ? isoDate(selected) : ""}
        required={required}
        disabled={disabled}
      />
      {open && !disabled && (
        <div className="date-picker mt-2 w-fit max-w-full overflow-x-auto rounded-lg border border-line-control bg-white p-2">
          <DayPicker
            mode="single"
            locale={language === "nb" ? nb : enGB}
            selected={selected}
            month={month}
            onMonthChange={(nextMonth) => setMonthState({ resetKey, month: nextMonth })}
            // Opening the calendar is an explicit user action.
            // oxlint-disable-next-line jsx-a11y/no-autofocus
            autoFocus
            onSelect={(date) => {
              if (!date) return
              update(displayDate(isoDate(date), separator))
              setOpen(false)
              buttonRef.current?.focus()
            }}
          />
        </div>
      )}
    </div>
  )
}
