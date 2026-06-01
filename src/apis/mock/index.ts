// Axios adapter for mock mode. Resolves every request from the bundled snapshot
// (public/mock/api/**) or the in-memory reservation store instead of the network.
// Installed on axiosInstance only when VITE_USE_MOCK === 'true'.

import type {
  AxiosAdapter,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import { loadJson, filterBooths, searchBooths, ok, type Wrapper } from "./data";
import * as reservations from "./reservations";

type Normalized = {
  method: string;
  path: string;
  query: Record<string, unknown>;
};

// Reduce a request to { method, /api/... path, merged query }. Handles both the
// relative URLs most apis use and the absolute api.jellyu-yonsei.com URLs more.ts uses.
function normalize(config: InternalAxiosRequestConfig): Normalized {
  const raw = (config.url ?? "").replace(/^https?:\/\/[^/]+/, "");
  const [rawPath, qs] = raw.split("?");
  const path = rawPath.replace(/\/+$/, "");
  const query: Record<string, unknown> = { ...(config.params ?? {}) };
  if (qs)
    new URLSearchParams(qs).forEach((v, k) => {
      query[k] = v;
    });
  return { method: (config.method ?? "get").toLowerCase(), path, query };
}

async function resolve(
  { method, path, query }: Normalized,
  body: Record<string, unknown>
): Promise<Wrapper | null> {
  let g: RegExpExecArray | null;

  if (method === "get") {
    if (path === "/api/home/current-performance")
      return loadJson("home/current-performance.json");
    if (path === "/api/home/popular-booths")
      return loadJson("home/popular-booths.json");

    if (path === "/api/performances") return loadJson("performances/list.json");
    if (path === "/api/performances/live-stages")
      return loadJson("performances/live-stages.json");
    if (path === "/api/performances/timetable")
      return loadJson("performances/timetable.json");
    if ((g = /^\/api\/performances\/(\d+)\/setlists$/.exec(path)))
      return loadJson(`performances/${g[1]}.setlists.json`);
    if ((g = /^\/api\/performances\/(\d+)\/images$/.exec(path)))
      return loadJson(`performances/${g[1]}.images.json`);
    if ((g = /^\/api\/performances\/(\d+)$/.exec(path)))
      return loadJson(`performances/${g[1]}.json`);

    if (path === "/api/booths/reservable")
      return loadJson("booths/reservable.json");
    if (path === "/api/booths/festival-day")
      return loadJson("booths/festival-day.json");
    if (path === "/api/booths/search") return searchBooths(query.keyword);
    if ((g = /^\/api\/booths\/(\d+)\/menus$/.exec(path)))
      return loadJson(`booths/${g[1]}.menus.json`);
    if ((g = /^\/api\/booths\/(\d+)\/images$/.exec(path)))
      return loadJson(`booths/${g[1]}.images.json`);
    if ((g = /^\/api\/booths\/(\d+)$/.exec(path)))
      return loadJson(`booths/${g[1]}.json`);
    if (path === "/api/booths") return filterBooths(query);

    if ((g = /^\/api\/notices\/(\d+)$/.exec(path)))
      return loadJson(`notices/${g[1]}.json`);
    if (path === "/api/notices") return loadJson("notices/list.json");

    if (path === "/api/barrier-free-infos")
      return loadJson("barrier-free-infos/list.json");
    if (path === "/api/lost-items") return loadJson("lost-items/list.json");
  }

  if (method === "post") {
    if ((g = /^\/api\/reservations\/booths\/(\d+)$/.exec(path)))
      return reservations.create(Number(g[1]), body as never);
    if (path === "/api/reservations/my")
      return reservations.my(body as never);
    if (/^\/api\/booths\/\d+\/clicks$/.test(path)) return ok(null);
    if (/^\/api\/performances\/\d+\/cheer-messages$/.test(path))
      return ok(null);
    if (path === "/api/info/reviews") return ok({ id: Date.now() });
  }

  if (method === "patch") {
    if ((g = /^\/api\/reservations\/(\d+)\/status$/.exec(path)))
      return reservations.cancel(Number(g[1]));
    if ((g = /^\/api\/reservations\/(\d+)$/.exec(path)))
      return reservations.update(Number(g[1]), body as never);
  }

  return null;
}

export const mockAdapter: AxiosAdapter = async (config) => {
  const req = normalize(config);

  let body: Record<string, unknown> = {};
  if (config.data) {
    if (typeof config.data === "string") {
      try {
        body = JSON.parse(config.data);
      } catch {
        /* leave empty */
      }
    } else if (typeof config.data === "object") {
      body = config.data as Record<string, unknown>;
    }
  }

  let data = await resolve(req, body);
  if (data == null) {
    console.warn(`[mock] no route for ${req.method.toUpperCase()} ${req.path}`);
    data = ok(null);
  }

  return {
    data,
    status: 200,
    statusText: "OK",
    headers: {},
    config,
  } as AxiosResponse;
};
