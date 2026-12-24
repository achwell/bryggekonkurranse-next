import { useEffect, useState } from "react"

import { osloDateInputValue } from "./formatDate"

export const useOsloToday = () => {
  const [today, setToday] = useState(() => osloDateInputValue(new Date()))

  useEffect(() => {
    const updateToday = () => setToday(osloDateInputValue(new Date()))
    const interval = window.setInterval(updateToday, 60_000)
    document.addEventListener("visibilitychange", updateToday)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener("visibilitychange", updateToday)
    }
  }, [])

  return today
}
