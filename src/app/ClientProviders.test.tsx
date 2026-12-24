import { configureStore } from "@reduxjs/toolkit"
import { QueryClient, useQuery, useQueryClient } from "@tanstack/react-query"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import { useEffect } from "react"
import { useStore } from "react-redux"
import { afterEach, describe, expect, it } from "vitest"

import { ClientProviders } from "@/app/ClientProviders"
import { createQueryClient } from "@/app/queryClient"

afterEach(cleanup)

const createStore = () => configureStore({ reducer: { app: (state = { ready: true }) => state } })

describe("ClientProviders", () => {
  it("makes TanStack Query and the existing Redux store available to children", async () => {
    const store = createStore()

    const Probe = () => {
      const activeStore = useStore()
      const query = useQuery({ queryKey: ["provider-test"], queryFn: async () => "query-ready" })
      return (
        <output>
          {activeStore === store ? "redux-ready" : "redux-missing"}:{query.data ?? "loading"}
        </output>
      )
    }

    render(
      <ClientProviders store={store}>
        <Probe />
      </ClientProviders>,
    )

    expect(await screen.findByText("redux-ready:query-ready")).toBeTruthy()
  })

  it("keeps a stable, isolated QueryClient for each provider tree", async () => {
    const clients = new Map<string, QueryClient>()
    const captureClient = (name: string) => (client: QueryClient) => {
      clients.set(name, client)
    }

    const ClientProbe = ({ onClient }: { onClient: (client: QueryClient) => void }) => {
      const queryClient = useQueryClient()
      useEffect(() => onClient(queryClient), [onClient, queryClient])
      return null
    }

    const firstStore = createStore()
    const secondStore = createStore()
    const firstCapture = captureClient("first")
    const secondCapture = captureClient("second")
    const view = render(
      <>
        <ClientProviders store={firstStore}>
          <ClientProbe onClient={firstCapture} />
        </ClientProviders>
        <ClientProviders store={secondStore}>
          <ClientProbe onClient={secondCapture} />
        </ClientProviders>
      </>,
    )

    await waitFor(() => expect(clients.size).toBe(2))
    const firstClient = clients.get("first")
    expect(firstClient).toBeTruthy()
    expect(clients.get("second")).toBeTruthy()
    expect(clients.get("second")).not.toBe(firstClient)

    view.rerender(
      <>
        <ClientProviders store={firstStore}>
          <ClientProbe onClient={firstCapture} />
        </ClientProviders>
        <ClientProviders store={secondStore}>
          <ClientProbe onClient={secondCapture} />
        </ClientProviders>
      </>,
    )
    await waitFor(() => expect(clients.get("first")).toBe(firstClient))
  })
})

describe("createQueryClient", () => {
  it("uses defaults that preserve RTK Query's current fetch behavior", () => {
    const client = createQueryClient()

    expect(client.getDefaultOptions()).toMatchObject({
      queries: {
        retry: false,
        gcTime: 0,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
      },
      mutations: { retry: false },
    })
    client.clear()
  })
})
