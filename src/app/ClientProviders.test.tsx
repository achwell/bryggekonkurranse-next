import { QueryClient, useQuery, useQueryClient } from "@tanstack/react-query"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import { useEffect } from "react"
import { afterEach, describe, expect, it } from "vitest"

import { ClientProviders } from "@/app/ClientProviders"
import { createQueryClient } from "@/app/queryClient"

afterEach(cleanup)

describe("ClientProviders", () => {
  it("makes TanStack Query available to children", async () => {
    const Probe = () => {
      const query = useQuery({ queryKey: ["provider-test"], queryFn: async () => "query-ready" })
      return <output>{query.data ?? "loading"}</output>
    }

    render(<ClientProviders><Probe /></ClientProviders>)

    expect(await screen.findByText("query-ready")).toBeTruthy()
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

    const firstCapture = captureClient("first")
    const secondCapture = captureClient("second")
    const view = render(
      <>
        <ClientProviders>
          <ClientProbe onClient={firstCapture} />
        </ClientProviders>
        <ClientProviders>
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
        <ClientProviders>
          <ClientProbe onClient={firstCapture} />
        </ClientProviders>
        <ClientProviders>
          <ClientProbe onClient={secondCapture} />
        </ClientProviders>
      </>,
    )
    await waitFor(() => expect(clients.get("first")).toBe(firstClient))
  })
})

describe("createQueryClient", () => {
  it("uses the app's explicit query and mutation defaults", () => {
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
