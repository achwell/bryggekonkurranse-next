import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeAll, expect, it, vi } from "vitest"

const { mutateAsync } = vi.hoisted(() => ({ mutateAsync: vi.fn() }))
vi.mock("./sessionApi", () => ({
  useRegisterAccountMutation: () => ({ mutateAsync }),
  useRegisterOrganizationMutation: () => ({ mutateAsync: vi.fn() }),
}))
vi.mock("@/features/profile/postalCodeApi", () => ({
  usePostalCodeLookupQuery: () => ({ data: undefined }),
}))

beforeAll(async () => {
  const [{ installMessages }, nb] = await Promise.all([
    import("@/i18n/messages"),
    import("@/i18n/catalog.nb.json").then((module) => module.default),
  ])
  const { setLanguage } = await import("@/i18n/language")
  installMessages("nb", nb)
  setLanguage("nb")
})
it("submits selected judge qualifications without assigning organization access", async () => {
  mutateAsync.mockReset().mockResolvedValue({ data: undefined })
  const { RegistrationForm } = await import("./RegistrationForm")
  const onRegistered = vi.fn()
  const user = userEvent.setup()
  render(<RegistrationForm onRegistered={onRegistered} onCancel={() => {}} />)

  const field = (label: string) => screen.getByLabelText(new RegExp(`^${label}(?: \\*)?$`))
  for (const [label, value] of [
    ["Fornavn", "Ada"],
    ["Etternavn", "Lovelace"],
    ["Adresse", "Gate 1"],
    ["Postnummer", "0001"],
    ["Poststed", "Oslo"],
    ["Telefonnummer", "+47 999 99 999"],
    ["E-postadresse", "ada@example.test"],
    ["Gjenta e-post", "ada@example.test"],
    ["Passord", "test-password-123"],
    ["Gjenta passord", "test-password-123"],
  ]) await user.type(field(label), value)

  await user.click(screen.getByRole("checkbox", { name: "Jeg er sertifisert dommer" }))
  await user.click(screen.getByRole("checkbox", { name: "BJCP" }))
  await user.click(screen.getByRole("button", { name: "Opprett konto" }))

  await waitFor(() => expect(mutateAsync).toHaveBeenCalledOnce())
  expect(mutateAsync.mock.calls[0][0].body.profile.judge_qualifications).toEqual(["BJCP"])
  expect(mutateAsync.mock.calls[0][0].body).not.toHaveProperty("organization")
  expect(onRegistered).toHaveBeenCalledOnce()
})
