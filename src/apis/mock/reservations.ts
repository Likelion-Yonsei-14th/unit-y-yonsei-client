// Stateful in-memory reservation store for mock mode.
// Lets create -> lookup -> cancel/update round-trip within a session.
// State is module-scoped, so it resets on page refresh.

import { loadJson, ok } from "./data";

type BoothDetail = {
  id: number;
  name: string;
  organization: string;
  location: number;
  sector: string;
  isFood: boolean;
  waitingCount: number;
  representativeMenus: string[];
  thumbnailUrl: string;
};

type Stored = {
  id: number;
  boothId: number;
  bookerName: string;
  phoneNumber: string;
  partySize: number;
  pin?: string;
  status: "PENDING" | "CANCELED";
  createdAt: string;
  aheadOfMe: number;
};

let seq = 1000;
const store: Stored[] = [];

const booth = async (id: number) =>
  (await loadJson<BoothDetail>(`booths/${id}.json`))?.data ?? null;

// Shape consumed by ReservationCompletePage.
const detail = (r: Stored, b: BoothDetail | null) => ({
  id: r.id,
  boothName: b?.name,
  bookerName: r.bookerName,
  phoneNumber: r.phoneNumber,
  partySize: r.partySize,
  createdAt: r.createdAt,
  aheadOfMe: r.aheadOfMe,
  status: r.status,
});

type CreateBody = {
  bookerName: string;
  phoneNumber: string;
  partySize: number;
  pin?: string;
};

export async function create(boothId: number, body: CreateBody) {
  const b = await booth(boothId);
  const r: Stored = {
    id: ++seq,
    boothId,
    bookerName: body.bookerName,
    phoneNumber: body.phoneNumber,
    partySize: body.partySize,
    pin: body.pin,
    status: "PENDING",
    // Server datetimes carry no timezone suffix (the UI appends "Z" itself),
    // so drop the trailing Z to match — otherwise it parses to "Invalid Date".
    createdAt: new Date().toISOString().replace("Z", ""),
    aheadOfMe: b?.waitingCount ?? 0,
  };
  store.push(r);
  return ok(detail(r, b));
}

type LookupBody = { bookerName: string; phoneNumber: string; pin?: string };

// Shape consumed by MyReservationPage.
export async function my(body: LookupBody) {
  const mine = store.filter(
    (r) =>
      r.bookerName === body.bookerName &&
      r.phoneNumber === body.phoneNumber &&
      (!body.pin || r.pin === body.pin)
  );
  const out = await Promise.all(
    mine.map(async (r) => {
      const b = await booth(r.boothId);
      return {
        id: r.id,
        status: r.status,
        booth: {
          id: b?.id,
          name: b?.name,
          organization: b?.organization,
          location: b?.location,
          sector: b?.sector,
          isFood: b?.isFood,
          waitingCount: b?.waitingCount,
          representativeMenus: b?.representativeMenus ?? [],
          thumbnailUrl: b?.thumbnailUrl,
        },
      };
    })
  );
  return ok(out);
}

export function cancel(id: number) {
  const r = store.find((x) => x.id === id);
  if (r) r.status = "CANCELED";
  return ok(r ? { id: r.id, status: r.status } : null);
}

type UpdateBody = {
  newBookerName?: string;
  newPhoneNumber?: string;
  newPartySize?: number;
};

export async function update(id: number, body: UpdateBody) {
  const r = store.find((x) => x.id === id);
  if (r) {
    if (body.newBookerName) r.bookerName = body.newBookerName;
    if (body.newPhoneNumber) r.phoneNumber = body.newPhoneNumber;
    if (body.newPartySize) r.partySize = body.newPartySize;
  }
  const b = r ? await booth(r.boothId) : null;
  return ok(r ? detail(r, b) : null);
}
