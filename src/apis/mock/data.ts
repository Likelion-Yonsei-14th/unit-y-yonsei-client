// Static-JSON loading + booth-list merge/filter helpers for mock mode.
// The bundled snapshot lives under public/mock/api/** and is served at /mock/api/...
// Every snapshot file is already a { success, data, error } wrapper.

const MOCK_BASE = "/mock/api";

export type Wrapper<T = unknown> = {
  success: boolean;
  data: T;
  error: { code: string; message: string } | null;
};

export const ok = <T,>(data: T): Wrapper<T> => ({
  success: true,
  data,
  error: null,
});

// Fetch + parse a snapshot file. Returns null on 404 or when the SPA fallback
// serves index.html instead of JSON (so callers can fall back gracefully).
export async function loadJson<T = unknown>(
  path: string
): Promise<Wrapper<T> | null> {
  try {
    const res = await fetch(`${MOCK_BASE}/${path}`);
    if (!res.ok) return null;
    const text = await res.text();
    try {
      return JSON.parse(text) as Wrapper<T>;
    } catch {
      return null; // HTML (SPA fallback) or malformed
    }
  } catch {
    return null;
  }
}

type Booth = {
  id: number;
  name: string;
  organization: string;
  description: string | null;
  date: number | null;
  sector: string | null;
  isFood: boolean;
  isFoodTruck: boolean;
  [key: string]: unknown;
};

async function allBooths(): Promise<Booth[]> {
  const [p0, p1] = await Promise.all([
    loadJson<{ content: Booth[] }>("booths/list_page0.json"),
    loadJson<{ content: Booth[] }>("booths/list_page1.json"),
  ]);
  return [...(p0?.data?.content ?? []), ...(p1?.data?.content ?? [])];
}

function paginate(content: Booth[], query: Record<string, unknown>) {
  const size = Number(query.size ?? 100);
  const page = Number(query.page ?? 0);
  return ok({
    content,
    page,
    size,
    totalElements: content.length,
    totalPages: 1,
    hasNext: false,
  });
}

const asBool = (v: unknown) => String(v) === "true";

// GET /api/booths — the snapshot has the full list; we apply the same filters
// the server used to (date / sector / isFoodTruck / isFood) client-side.
export async function filterBooths(query: Record<string, unknown>) {
  let booths = await allBooths();
  if (query.date != null)
    booths = booths.filter((b) => b.date === Number(query.date));
  if (query.sector)
    booths = booths.filter((b) => b.sector === query.sector);
  if (query.isFoodTruck != null)
    booths = booths.filter((b) => b.isFoodTruck === asBool(query.isFoodTruck));
  if (query.isFood != null)
    booths = booths.filter((b) => b.isFood === asBool(query.isFood));
  return paginate(booths, query);
}

// GET /api/booths/search?keyword= — dynamic on prod, so we filter the list.
export async function searchBooths(keyword: unknown) {
  const k = String(keyword ?? "").toLowerCase();
  const booths = (await allBooths()).filter((b) =>
    [b.name, b.organization, b.description]
      .filter((f): f is string => typeof f === "string")
      .some((f) => f.toLowerCase().includes(k))
  );
  return paginate(booths, {});
}
