import { configureStore } from "@reduxjs/toolkit"

import { authApi } from "@/features/auth/sessionApi"

export const store = configureStore({
  reducer: { [authApi.reducerPath]: authApi.reducer },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(authApi.middleware),
})
