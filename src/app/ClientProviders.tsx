"use client"

import type { EnhancedStore } from "@reduxjs/toolkit"
import { QueryClientProvider } from "@tanstack/react-query"
import { useState } from "react"
import { Provider } from "react-redux"

import { createQueryClient } from "@/app/queryClient"

export const ClientProviders = ({ store, children }: { store: EnhancedStore; children: React.ReactNode }) => {
  const [queryClient] = useState(createQueryClient)

  return (
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>{children}</Provider>
    </QueryClientProvider>
  )
}
