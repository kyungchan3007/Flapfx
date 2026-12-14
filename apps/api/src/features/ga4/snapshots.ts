// GA4 저장된 한 장(team_snapshots)의 모양 · 읽기 (작업 0349 · 0359 · 0374)
//   쓰는 쪽(sync/* · 스크립트)이 이 모양으로 저장하고, 읽는 쪽(summary)이 같은 검사로 읽음 — JSON 이 깨졌거나 모양이 다르면 null (지어내지 않음)
//   의존 없음: 스크립트가 sync/* 를 거쳐 가져오므로 패키지 이름 가져오기 금지 · 상대 경로는 .ts 까지
import { isCount, isDay, isRecord } from "../../shared/plain/guards.ts";

export type EngagementRow = { path: string; views: number; sessions: number; engagementRate: number; bounceRate: number; viewsPerSession: number; users: number | null; engagementSeconds: number | null };
export type PageEngagementData = { from: string; to: string; pages: EngagementRow[] };

export type ClickData = { from: string; to: string; since: string; events: { name: string; count: number; users: number }[] };

export type HumanDay = { day: string; users: number; sessions: number; engagedSessions: number | null; engagementSeconds: number | null };
export type HumanGroup = { name: string; users: number; sessions: number; engagedSessions: number | null };
export type HumanData = { from: string; to: string; days: HumanDay[]; devices: HumanGroup[]; countries: HumanGroup[] };

export type SearchCountryData = { from: string; to: string; countries: { code: string; count: number }[] };

export type ErrorData = {
  from: string;
  to: string;
  days: { day: string; count: number }[];
  messages: { kind: string; text: string; count: number }[] | null;
  paths: { path: string; count: number }[];
  yesterday: { day: string; count: number; top: string | null };
};

const isRate = (v: unknown): v is number => typeof v === "number" && v >= 0 && v <= 1;
const isCountOrNull = (v: unknown): v is number | null => v === null || isCount(v);
const isSeconds = (v: unknown): v is number | null => v === null || (typeof v === "number" && Number.isFinite(v) && v >= 0);

const jsonOf = (body: string): unknown => {
  try {
    return JSON.parse(body);
  } catch {
    return null;
  }
};

/** 페이지별 머무름 한 장 */
export function parseEngagement(body: string): PageEngagementData | null {
  const j = jsonOf(body);
  if (!isRecord(j) || !isDay(j.from) || !isDay(j.to) || !Array.isArray(j.pages)) return null;
  const pages: EngagementRow[] = [];
  for (const p of j.pages) {
    if (!isRecord(p) || typeof p.path !== "string" || !isCount(p.views) || !isCount(p.sessions) || !isRate(p.engagementRate) || !isRate(p.bounceRate) || typeof p.viewsPerSession !== "number" || !(p.viewsPerSession >= 0) || !Number.isFinite(p.viewsPerSession)) return null;
    // 예전에 저장한 글에는 머문 시간 · 사용자 칸이 없음 — 그 칸만 null (작업 0566)
    const { users = null, engagementSeconds = null } = p;
    if (!isCountOrNull(users) || !isSeconds(engagementSeconds)) return null;
    pages.push({ path: p.path, views: p.views, sessions: p.sessions, engagementRate: p.engagementRate, bounceRate: p.bounceRate, viewsPerSession: p.viewsPerSession, users, engagementSeconds });
  }
  return { from: j.from, to: j.to, pages };
}

/** 버튼 클릭 한 장 */
export function parseClicks(body: string): ClickData | null {
  const j = jsonOf(body);
  if (!isRecord(j) || !isDay(j.from) || !isDay(j.to) || !isDay(j.since) || !Array.isArray(j.events)) return null;
  const events: ClickData["events"] = [];
  for (const e of j.events) {
    if (!isRecord(e) || typeof e.name !== "string" || !isCount(e.count) || !isCount(e.users)) return null;
    events.push({ name: e.name, count: e.count, users: e.users });
  }
  return { from: j.from, to: j.to, since: j.since, events };
}

function groupsOf(v: unknown): HumanGroup[] | null {
  if (!Array.isArray(v)) return null;
  const out: HumanGroup[] = [];
  for (const g of v) {
    if (!isRecord(g) || typeof g.name !== "string" || !isCount(g.users) || !isCount(g.sessions) || !isCountOrNull(g.engagedSessions)) return null;
    out.push({ name: g.name, users: g.users, sessions: g.sessions, engagedSessions: g.engagedSessions });
  }
  return out;
}

/** 목록의 모든 줄이 모양에 맞을 때만 */
const listOf = <T>(v: unknown, row: (x: Record<string, unknown>) => T | null): T[] | null => {
  if (!Array.isArray(v)) return null;
  const out = v.map((x) => (isRecord(x) ? row(x) : null));
  return out.every((x) => x !== null) ? (out as T[]) : null;
};

/** 브라우저 오류 한 장 */
export function parseErrors(body: string): ErrorData | null {
  const j = jsonOf(body);
  if (!isRecord(j) || !isDay(j.from) || !isDay(j.to) || !isRecord(j.yesterday)) return null;
  const { day, count, top } = j.yesterday;
  if (!isDay(day) || !isCount(count) || !(top === null || typeof top === "string")) return null;
  const days = listOf(j.days, (d) => (isDay(d.day) && isCount(d.count) ? { day: d.day, count: d.count } : null));
  const paths = listOf(j.paths, (p) => (typeof p.path === "string" && isCount(p.count) ? { path: p.path, count: p.count } : null));
  const messages = j.messages === null ? null : listOf(j.messages, (m) => (typeof m.kind === "string" && typeof m.text === "string" && isCount(m.count) ? { kind: m.kind, text: m.text, count: m.count } : null));
  if (!days || !paths || (j.messages !== null && !messages)) return null;
  return { from: j.from, to: j.to, days, messages, paths, yesterday: { day, count, top } };
}

/** 검색에서 고른 나라 한 장 */
export function parseSearchCountries(body: string): SearchCountryData | null {
  const j = jsonOf(body);
  if (!isRecord(j) || !isDay(j.from) || !isDay(j.to)) return null;
  const countries = listOf(j.countries, (c) => (typeof c.code === "string" && isCount(c.count) ? { code: c.code, count: c.count } : null));
  return countries ? { from: j.from, to: j.to, countries } : null;
}

/** 사람 판별 값 한 장 */
export function parseHuman(body: string): HumanData | null {
  const j = jsonOf(body);
  if (!isRecord(j) || !isDay(j.from) || !isDay(j.to) || !Array.isArray(j.days)) return null;
  const days: HumanDay[] = [];
  for (const d of j.days) {
    if (!isRecord(d) || !isDay(d.day) || !isCount(d.users) || !isCount(d.sessions) || !isCountOrNull(d.engagedSessions) || !isSeconds(d.engagementSeconds)) return null;
    days.push({ day: d.day, users: d.users, sessions: d.sessions, engagedSessions: d.engagedSessions, engagementSeconds: d.engagementSeconds });
  }
  const devices = groupsOf(j.devices);
  const countries = groupsOf(j.countries);
  return devices && countries ? { from: j.from, to: j.to, days, devices, countries } : null;
}
