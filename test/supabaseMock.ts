import { vi } from "vitest";

type QueryResult = { data?: unknown; error?: { message: string } | null };

/**
 * Minimal chainable Supabase client. Each table resolves to the result given
 * for it, and `queries` records every builder so tests can assert its calls.
 */
export function createSupabaseMock(results: Record<string, QueryResult>) {
  const queries: { table: string; query: ReturnType<typeof createQuery> }[] =
    [];

  function createQuery(table: string) {
    const result = { data: null, error: null, ...results[table] };
    const query = {
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn(async () => result),
      single: vi.fn(async () => result),
      then: (resolve: (value: typeof result) => unknown) =>
        Promise.resolve(result).then(resolve),
    };
    return query;
  }

  return {
    client: {
      from: (table: string) => {
        const query = createQuery(table);
        queries.push({ table, query });
        return query;
      },
    },
    queriesFor: (table: string) =>
      queries.filter((entry) => entry.table === table).map((e) => e.query),
  };
}
