export type Language = "nb" | "en"

const storageKey = "bryggekonkurranse-language"

export const getLanguage = (): Language => (localStorage.getItem(storageKey) === "en" ? "en" : "nb")

export const getLocale = () => (getLanguage() === "nb" ? "nb-NO" : "en-GB")

export const setLanguage = (language: Language) => {
  localStorage.setItem(storageKey, language)
  document.documentElement.lang = language === "nb" ? "nb" : "en-GB"
}
