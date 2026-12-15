import { beforeEach, describe, expect, it, vi } from "vitest";
import { createSupabaseMock } from "@/test/supabaseMock";
import { POST } from "./route";

const { requireUserMock } = vi.hoisted(() => ({ requireUserMock: vi.fn() }));

vi.mock("@/utils/supabase/requireUser", () => ({
  requireUser: requireUserMock,
}));

function setup() {
  const supabase = createSupabaseMock({
    account_members: {
      data: { account_id: "acc-1", accounts: { currency: "JPY" } },
    },
    transactions: { data: { id: "tx-1" } },
  });
  requireUserMock.mockResolvedValue({
    ok: true,
    user: { id: "user-1" },
    supabase: supabase.client,
  });
  return supabase;
}

function post(currency: string) {
  return POST(
    new Request("http://localhost/api/transactions", {
      method: "POST",
      body: JSON.stringify({
        title: "Coffee",
        type: "expense",
        currency,
        amount: "500",
        date: "2026-02-20T00:00:00.000Z",
        account_id: "acc-1",
      }),
    }),
  );
}

describe("POST /api/transactions", () => {
  beforeEach(() => {
    requireUserMock.mockReset();
  });

  it("creates a transaction in the account currency", async () => {
    const supabase = setup();

    const res = await post("jpy");

    expect(res.status).toBe(201);
    expect(
      supabase.queriesFor("account_members")[0].select,
    ).toHaveBeenCalledWith("account_id, accounts(currency)");
    expect(supabase.queriesFor("transactions")[0].insert).toHaveBeenCalledWith(
      expect.objectContaining({ currency: "JPY", account_id: "acc-1" }),
    );
  });

  it("rejects a currency that differs from the account's", async () => {
    const supabase = setup();

    const res = await post("USD");

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "currency must be JPY" });
    expect(supabase.queriesFor("transactions")).toHaveLength(0);
  });
});
