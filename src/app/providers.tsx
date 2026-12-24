"use client"

import dynamic from "next/dynamic"
import { useEffect, useState } from "react"

import { ClientProviders } from "@/app/ClientProviders"
import { getLanguage } from "@/i18n/language"
import { installMessages, loadMessages } from "@/i18n/messages"

const AppShell = dynamic(() => import("@/app/LegacyLayout").then((module) => module.AppShell), {
  ssr: false,
})

export function Providers({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    void (async () => {
      const language = getLanguage()
      document.documentElement.lang = language === "nb" ? "nb" : "en-GB"
      try {
        await loadMessages(language)
      } catch (error) {
        console.warn("Could not load server translations; using bundled catalog", error)
        const catalog =
          language === "nb" ? await import("@/i18n/catalog.nb.json") : await import("@/i18n/catalog.en.json")
        installMessages(language, catalog.default)
      }
      setReady(true)
    })()
  }, [])
  if (!ready) return <output className="block">Laster…</output>
  return (
    <ClientProviders>
      <AppShell>{children}</AppShell>
    </ClientProviders>
  )
}
