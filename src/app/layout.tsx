import "./globals.css"
import "@/styles/styles.scss"
import "@/styles/tailwind.css"
import { Providers } from "@/app/providers"

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="nb"><body><Providers>{children}</Providers></body></html>
}
