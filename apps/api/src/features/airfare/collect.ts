// 항공권 달력 수집 (작업 0234) — 키가 없으면 건너뜀 · 도시 하나가 실패해도 다음 도시 계속 · 절대 던지지 않음 (환율 수집에 번지지 않게)
// 받지 못한 도시는 저장하지 않음 — 숫자를 지어내지 않는다 (AGENTS.md 7) · 키 값 · 검색 주소는 어떤 글에도 남기지 않음 (AGENTS.md 6)
import type { RunLog, RunStatus } from "../../db/runs";
import { withRun } from "../../shared/collect/run";
import { ensureOk } from "../../shared/collect/source-error";
import { errorText } from "../../shared/collect/scrub";
import { airfareDue } from "./due";
import { AIRFARE_CITIES, calendarUrl, parseCalendar } from "./sources/serpapi";

export type AirfareRow = { airport: string; fetchedOn: string; depart: string; returnDate: string; price: number; fetchedAt: string };

export interface AirfareStore extends RunLog {
  /** 같은 (airport, fetchedOn, depart) 는 덮어씀 */
  saveDays(rows: AirfareRow[]): Promise<number>;
  /** 그날 이미 받은 공항 코드 */
  fetchedToday(fetchedOn: string): Promise<string[]>;
}

export type AirfareResult = {
  status: RunStatus | "skipped" | "already";
  rows: number;
  message: string | null;
  cities: { airport: string; status: RunStatus; rows: number }[];
};

type CityRun = AirfareResult & { status: RunStatus };

const MAX_MESSAGE = 500;

export async function collectAirfare(store: AirfareStore, opts: { key?: string; today: string; fetcher?: typeof fetch; now?: () => Date }): Promise<AirfareResult> {
  const key = opts.key?.trim();
  const none = (status: AirfareResult["status"], message: string | null): AirfareResult => ({ status, rows: 0, message, cities: [] });
  if (!key) return none("skipped", "SERPAPI_KEY 가 없어 건너뜀");
  const now = opts.now ?? (() => new Date());
  const doFetch = opts.fetcher ?? ((u: Parameters<typeof fetch>[0], i?: RequestInit) => fetch(u, i));
  const fail = (e: unknown): CityRun => ({ status: "error", rows: 0, message: errorText(e, key).slice(0, MAX_MESSAGE), cities: [] });

  if (airfareDue(opts.today, []).length === 0) return none("skipped", "월 · 수 · 금이 아님");
  let due: string[];
  try {
    due = airfareDue(opts.today, await store.fetchedToday(opts.today));
  } catch (e) {
    return fail(e);
  }
  if (due.length === 0) return none("already", null);

  return withRun(store, "serpapi", now, async (): Promise<CityRun> => {
    const cities: AirfareResult["cities"] = [];
    const messages: string[] = [];
    for (const airport of due) {
      if (!AIRFARE_CITIES.some((c) => c.airport === airport)) continue;
      try {
        const res = await doFetch(calendarUrl(airport, key, opts.today).toString(), { signal: AbortSignal.timeout(30_000) });
        ensureOk("serpapi", res);
        const days = parseCalendar(await res.json());
        if (days.length === 0) {
          cities.push({ airport, status: "empty", rows: 0 });
          messages.push(`${airport}: 빈 결과`); // 빠진 공항이 실행 기록에 남게 · 응답 안의 글은 넣지 않음 (AIR-05 · 작업 0467)
          continue;
        }
        const fetchedAt = now().toISOString();
        const rows = await store.saveDays(days.map((d) => ({ airport, fetchedOn: opts.today, depart: d.depart, returnDate: d.return, price: d.price, fetchedAt })));
        cities.push({ airport, status: "ok", rows });
      } catch (e) {
        cities.push({ airport, status: "error", rows: 0 });
        messages.push(`${airport}: ${errorText(e, key)}`);
      }
    }
    const rows = cities.reduce((n, c) => n + c.rows, 0);
    const status: RunStatus = cities.some((c) => c.status === "ok") ? "ok" : cities.some((c) => c.status === "error") ? "error" : "empty";
    return { status, rows, message: messages.length ? messages.join(" · ").slice(0, MAX_MESSAGE) : null, cities };
  }, fail);
}
