import { useEffect, useState } from "react"

const mobileQuery = "(max-width: 639px)"

export const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(
    () => typeof window.matchMedia === "function" && window.matchMedia(mobileQuery).matches,
  )

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return
    const media = window.matchMedia(mobileQuery)
    const update = () => setIsMobile(media.matches)
    media.addEventListener("change", update)
    update()
    return () => media.removeEventListener("change", update)
  }, [])

  return isMobile
}
