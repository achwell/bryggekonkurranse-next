import { beforeEach, describe, expect, it, vi } from "vitest";

const { query, getConnection, connectionQuery, createLocalAccount } = vi.hoisted(() => ({
  query: vi.fn(),
  getConnection: vi.fn(),
  connectionQuery: vi.fn(),
  createLocalAccount: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/server/authDatabase", () => ({
  databasePool: () => ({ query, getConnection }),
  createLocalAccount,
}));

import { createAdminUser, listAdminUsersPage, updateAdminUser } from "@/server/userAdminDatabase";

const actorId = "actor-id";
const ownOrganizationId = "own-org";
const foreignOrganizationId = "foreign-org";

const profile = {
  first_name: "Alex",
  middle_name: null,
  last_name: "Brewer",
  address: "1 Main Street",
  zip: "0123",
  city: "Oslo",
  phone: "+4712345678",
  email: "alex@example.com",
  brewery_name: null,
  judge_qualifications: [],
};

describe("organization scoped admin user database access", () => {
  beforeEach(() => {
    query.mockReset();
    getConnection.mockReset();
    connectionQuery.mockReset();
    createLocalAccount.mockReset();
  });

  it("filters the admin user list to users whose memberships are all in the actor's organization", async () => {
    query.mockImplementation(async (sql: string) => {
      if (sql.includes("AS master")) return [{ locked: false, master: false }];
      if (sql.includes("SELECT DISTINCT om.organization_id")) return [{ id: ownOrganizationId }];
      if (sql.includes("COUNT(*)")) return [{ totalItems: 1 }];
      if (sql.includes("LIMIT ? OFFSET ?"))
        return [
          {
            id: "own-user",
            displayName: "Own User",
            first_name: "Own",
            middle_name: null,
            last_name: "User",
            address: null,
            zip: null,
            city: null,
            phone: null,
            email: "own@example.com",
            brewery_name: null,
            judgeActive: false,
            locked: false,
          },
        ];
      return [];
    });

    const result = await listAdminUsersPage(
      { page: 0, size: 25, search: "", roles: "", sort: "displayName", direction: "asc" },
      actorId,
    );

    expect(result.items.map(({ id }) => id)).toEqual(["own-user"]);
    const countSql = query.mock.calls.find(([sql]) =>
      String(sql).includes("COUNT(*)"),
    )?.[0] as string;
    expect(countSql).toContain("managed_membership.organization_id IN (?)");
    expect(countSql).toContain("outside_membership.organization_id NOT IN (?)");
    expect(query.mock.calls.find(([sql]) => String(sql).includes("COUNT(*)"))?.[1]).toContain(
      ownOrganizationId,
    );
  });

  it("caps the admin user page index before calculating the database offset", async () => {
    query.mockImplementation(async (sql: string) => {
      if (sql.includes("AS master")) return [{ locked: false, master: false }];
      if (sql.includes("SELECT DISTINCT om.organization_id")) return [{ id: ownOrganizationId }];
      if (sql.includes("COUNT(*)")) return [{ totalItems: 0 }];
      return [];
    });

    const result = await listAdminUsersPage(
      { page: 10_001, size: 25, search: "", roles: "", sort: "displayName", direction: "asc" },
      actorId,
    );

    expect(result.page).toBe(10_000);
    const listCall = query.mock.calls.find(([sql]) => String(sql).includes("LIMIT ? OFFSET ?"));
    expect(listCall?.[1]).toEqual(expect.arrayContaining([25, 250_000]));
  });

  it("rejects creating an account in a different organization and assigns an allowed account to the actor's organization", async () => {
    query.mockImplementation(async (sql: string) => {
      if (sql.includes("AS master")) return [{ locked: false, master: false }];
      if (sql.includes("SELECT DISTINCT om.organization_id")) return [{ id: ownOrganizationId }];
      return [];
    });
    createLocalAccount.mockResolvedValue("created");

    await expect(
      createAdminUser(profile, "password", actorId, foreignOrganizationId),
    ).resolves.toBe("forbidden");
    expect(createLocalAccount).not.toHaveBeenCalled();

    await expect(createAdminUser(profile, "password", actorId, ownOrganizationId)).resolves.toBe(
      "created",
    );
    expect(createLocalAccount).toHaveBeenCalledWith(profile, "password", ownOrganizationId);
  });

  it("requires an organization choice when the actor administers more than one organization", async () => {
    query.mockImplementation(async (sql: string) => {
      if (sql.includes("AS master")) return [{ locked: false, master: false }];
      if (sql.includes("SELECT DISTINCT om.organization_id")) {
        return [{ id: ownOrganizationId }, { id: "second-org" }];
      }
      return [];
    });

    await expect(createAdminUser(profile, "password", actorId)).resolves.toBe("organization-required");
    expect(createLocalAccount).not.toHaveBeenCalled();
  });

  it("does not update a user who is outside the actor's organization scope", async () => {
    query.mockImplementation(async (sql: string) => {
      if (sql.includes("AS master")) return [{ locked: false, master: false }];
      if (sql.includes("SELECT DISTINCT om.organization_id")) return [{ id: ownOrganizationId }];
      return [];
    });
    connectionQuery.mockResolvedValue([]);
    getConnection.mockResolvedValue({
      beginTransaction: vi.fn(),
      query: connectionQuery,
      rollback: vi.fn(),
      release: vi.fn(),
    });

    const result = await updateAdminUser("foreign-user", actorId, profile, ["BREWER"], []);

    expect(result).toBe("not-found");
    expect(connectionQuery.mock.calls[0][0]).toContain(
      "outside_membership.organization_id NOT IN (?)",
    );
    expect(connectionQuery.mock.calls[0][1]).toEqual([
      "foreign-user",
      ownOrganizationId,
      ownOrganizationId,
    ]);
    expect(connectionQuery).toHaveBeenCalledTimes(1);
  });
});
