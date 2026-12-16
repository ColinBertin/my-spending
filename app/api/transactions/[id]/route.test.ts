import { beforeEach, describe, expect, it, vi } from "vitest";
import { createSupabaseMock } from "@/test/supabaseMock";
import { PATCH } from "./route";

const { requireUserMock, createClientMock } = vi.hoisted(() => ({
  requireUserMock: vi.fn(),
  createClientMock: vi.fn(),
}));

vi.mock("@/utils/supabase/requireUser", () => ({
  requireUser: requireUserMock,
}));
vi.mock("@/utils/supabase/server", () => ({ createClient: createClientMock }));

const context = { params: Promise.resolve({ id: "tx-1" }) };

function setup() {
  const supabase = createSupabaseMock({
    transactions: {
      data: {
        id: "tx-1",
        title: "Coffee",
        account_id: "acc-1",
        created_by: "user-1",
      },
    },
    account_members: {
      data: { account_id: "acc-1", accounts: { currency: "JPY" } },
    },
    categories: {
      data: {
        id: "cat-1",
        name: "Food",
        icon: "HiCoffee",
        icon_pack: "hi",
        color: "rose",
      },
    },
  });
  requireUserMock.mockResolvedValue({
    ok: true,
    user: { id: "user-1" },
    supabase: supabase.client,
  });
  createClientMock.mockResolvedValue(supabase.client);
  return supabase;
}

function patch(currency: string) {
  return PATCH(
    new Request("http://localhost/api/transactions/tx-1", {
      method: "PATCH",
      body: JSON.stringify({
        title: "Lunch",
        type: "expense",
        currency,
        amount: 900,
        date: "2026-02-20T00:00:00.000Z",
        category_id: "cat-1",
      }),
    }),
    context,
  ) as Promise<Response>;
}

beforeEach(() => {
  requireUserMock.mockReset();
  createClientMock.mockReset();
});

describe("PATCH /api/transactions/[id]", () => {
  it("updates a transaction in the account currency", async () => {
    const supabase = setup();

    const res = await patch("jpy");

    expect(res.status).toBe(200);
    expect(
      supabase.queriesFor("account_members")[0].select,
    ).toHaveBeenCalledWith("account_id, accounts(currency)");
    const [, write] = supabase.queriesFor("transactions");
    expect(write.update).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Lunch",
        currency: "JPY",
        category_name: "Food",
      }),
    );
    expect(write.eq).toHaveBeenCalledWith("id", "tx-1");
    expect(write.eq).toHaveBeenCalledWith("created_by", "user-1");
  });

  it("rejects a currency that differs from the account's", async () => {
    const supabase = setup();

    const res = await patch("USD");

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "currency must be JPY" });
    // Only the authorization read ran, no update.
    expect(supabase.queriesFor("transactions")).toHaveLength(1);
  });
});
