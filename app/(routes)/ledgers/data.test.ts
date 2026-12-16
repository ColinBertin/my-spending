import { describe, expect, it } from "vitest";
import { Transaction } from "@/types";
import { isAccruedExpenseTransaction } from "./data";

function makeTransaction(overrides: Partial<Transaction> = {}): Transaction {
  return {
    id: "tx-1",
    title: "Lunch",
    account_id: "account-1",
    type: "expense",
    category_id: "category-1",
    category_name: "Travel",
    amount: 1000,
    currency: "JPY",
    date: new Date("2026-01-15T00:00:00Z"),
    created_by: "user-1",
    ...overrides,
  };
}

describe("isAccruedExpenseTransaction", () => {
  it.each(["Las Vegas Hotel", "Headphones", "Smartphone case", "Megaphone"])(
    "does not match keywords inside other words: %s",
    (title) => {
      expect(isAccruedExpenseTransaction(makeTransaction({ title }))).toBe(
        false,
      );
    },
  );

  it.each([
    "Tokyo Gas",
    "Gas bill",
    "gas, march",
    "(electricity)",
    "internet-bill",
    "Phone",
  ])("matches keywords as whole words: %s", (title) => {
    expect(isAccruedExpenseTransaction(makeTransaction({ title }))).toBe(true);
  });

  it("matches keywords case-insensitively and ignores surrounding whitespace", () => {
    expect(
      isAccruedExpenseTransaction(makeTransaction({ title: "  TOKYO GAS  " })),
    ).toBe(true);
  });

  it.each([
    "水道光熱費",
    "通信費",
    "Utilities",
    "Utility",
    "Communication",
    "  水道光熱費  ",
    " Communication ",
  ])("treats accrued category %j as accrued regardless of title", (name) => {
    expect(
      isAccruedExpenseTransaction(
        makeTransaction({ category_name: name, title: "Lunch" }),
      ),
    ).toBe(true);
  });

  it("returns false for a non-accrued category with an unrelated title", () => {
    expect(
      isAccruedExpenseTransaction(
        makeTransaction({ category_name: "Travel", title: "Lunch" }),
      ),
    ).toBe(false);
  });

  it("returns false for income even with an accrued category and keyword title", () => {
    expect(
      isAccruedExpenseTransaction(
        makeTransaction({
          type: "income",
          title: "Gas bill",
          category_name: "水道光熱費",
        }),
      ),
    ).toBe(false);
  });
});
