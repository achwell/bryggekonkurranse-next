import { getLanguage, type Language } from "./language"
import { manifest } from "./manifest"

export type MessageKey = keyof typeof manifest

type TranslationArgs<K extends MessageKey> = [] | [values: Record<string, string | number>]

const catalogs: Partial<Record<Language, Record<string, string>>> = {}

export const installMessages = (language: Language, data: unknown) => {
  const flat: Record<string, string> = {}
  const collect = (node: unknown) => {
    if (!node || typeof node !== "object" || Array.isArray(node)) throw new Error("Invalid translation group")
    for (const [key, value] of Object.entries(node)) {
      if (typeof value === "string") {
        if (Object.hasOwn(flat, key)) throw new Error(`Duplicate translation: ${key}`)
        flat[key] = value
      } else {
        collect(value)
      }
    }
  }
  collect(data)
  for (const [key, expected] of Object.entries(manifest)) {
    const message = flat[key]
    if (typeof message !== "string" || !message.trim()) throw new Error(`Missing translation: ${language}.${key}`)
    const actual = [...new Set([...message.matchAll(/\{(\w+)\}/g)].map((match) => match[1]))].sort()
    if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Invalid translation parameters: ${key}`)
  }
  catalogs[language] = flat
}

export const loadMessages = async (language: Language) => {
  const response = await fetch(`/api/v1/messages/${language}`, { headers: { Accept: "application/json" } })
  if (!response.ok) throw new Error(`Could not load translations (${response.status})`)
  installMessages(language, await response.json())
}

export const t = <K extends MessageKey>(key: K, ...args: TranslationArgs<K>): string => {
  const message = catalogs[getLanguage()]?.[key]
  if (message === undefined) throw new Error(`Missing translation: ${getLanguage()}.${key}`)
  const values: Record<string, string | number> | undefined = args[0]
  return values
    ? message.replace(/\{(\w+)\}/g, (_, name: string) => {
        if (!(name in values)) throw new Error(`Missing translation parameter: ${key}.${name}`)
        return String(values[name])
      })
    : message
}
