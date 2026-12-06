// 작업 0497 — 데이터 검증 코드 검사 규칙 (순수 함수 · 입출력만 · 읽기 · 네트워크 없음)
// 행 모양은 src/db/schema.ts 의 열 그대로 · D1 을 JSON 으로 읽으면 빈 값은 null
export type Severity = "error" | "warn" | "info";
export type RuleId = "fx-missing" | "fx-zero" | "fx-empty" | "fx-jump" | "fx-fallback" | "airfare-stuck" | "monthly-missing";
export type Issue = {
  rule: RuleId;
  severity: Severity;
  subject: string;
  date: string | null;
  message: string;
  count?: number;
  detail?: Record<string, string | number>;
};
export type FxRow = { date: string; currency: string; unit: number; baseRate: number | null; source: "koreaexim" | "frankfurter" };
export type AirfareRow = { airport: string; fetchedOn: string; depart: string; returnDate: string; price: number };
export type IndicatorRow = { series: string; period: string; value: number | null; source: string };

export const DEFAULT_JUMP_THRESHOLD = 0.03;
/** 통화별 기준값(없으면 기본 3%) — 지금은 모두 기본 */
export const JUMP_THRESHOLDS: Record<string, number> = {};

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;

/** 한국 시각(UTC+9) 날짜 YYYY-MM-DD */
export function kstToday(now: Date): string {
  return new Date(now.getTime() + 9 * HOUR_MS).toISOString().slice(0, 10);
}

const toMs = (date: string) => new Date(`${date}T00:00:00Z`).getTime();
const fromMs = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** 오늘이 평일이면 오늘 · 토 · 일이면 직전 금요일 (공휴일은 모름) */
export function latestWeekday(today: string): string {
  const day = new Date(toMs(today)).getUTCDay();
  const back = day === 0 ? 2 : day === 6 ? 1 : 0;
  return fromMs(toMs(today) - back * DAY_MS);
}

const isNum = (v: number | null): v is number => typeof v === "number" && Number.isFinite(v);

function groupBy<T>(rows: T[], key: (row: T) => string): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const row of rows) {
    const k = key(row);
    const list = map.get(k);
    if (list) list.push(row);
    else map.set(k, [row]);
  }
  return map;
}

export function checkFx(rows: FxRow[], opts: { today: string; thresholds?: Record<string, number> }): Issue[] {
  const issues: Issue[] = [];
  const latest = latestWeekday(opts.today);
  const thresholds = { ...JUMP_THRESHOLDS, ...opts.thresholds };
  for (const [currency, list] of groupBy(rows, (r) => r.currency)) {
    const sorted = [...list].sort((a, b) => a.date.localeCompare(b.date));
    if (!sorted.some((r) => r.date === latest)) {
      issues.push({ rule: "fx-missing", severity: "error", subject: currency, date: latest, message: `${currency} 환율이 가장 최근 평일(${latest}) 행에 없습니다.` });
    }
    for (const row of sorted) {
      if (row.baseRate === 0) issues.push({ rule: "fx-zero", severity: "error", subject: currency, date: row.date, message: `${currency} ${row.date} 환율 값이 0 입니다.` });
      else if (!isNum(row.baseRate)) issues.push({ rule: "fx-empty", severity: "error", subject: currency, date: row.date, message: `${currency} ${row.date} 환율 값이 비어 있습니다.` });
    }
    const threshold = thresholds[currency] ?? DEFAULT_JUMP_THRESHOLD;
    const valid = sorted.filter((r) => isNum(r.baseRate) && r.baseRate > 0 && r.unit > 0);
    for (let i = 1; i < valid.length; i++) {
      const before = (valid[i - 1].baseRate as number) / valid[i - 1].unit;
      const after = (valid[i].baseRate as number) / valid[i].unit;
      const change = (after - before) / before;
      if (Math.abs(change) > threshold + 1e-12) {
        const pct = Math.round(change * 10000) / 100;
        issues.push({
          rule: "fx-jump",
          severity: "warn",
          subject: currency,
          date: valid[i].date,
          message: `${currency} 환율이 ${valid[i - 1].date} 대비 ${valid[i].date} 에 ${pct}% 변했습니다 (기준 ${Math.round(threshold * 10000) / 100}%).`,
          detail: { pct, from: valid[i - 1].date },
        });
      }
    }
    for (const row of sorted) {
      if (row.source === "frankfurter") {
        issues.push({ rule: "fx-fallback", severity: "info", subject: currency, date: row.date, message: `${currency} ${row.date} 환율은 예비 출처(Frankfurter)로 채웠습니다.` });
      }
    }
  }
  return issues;
}

export function checkAirfare(rows: AirfareRow[], opts: { stuckDays?: number } = {}): Issue[] {
  const days = opts.stuckDays ?? 3;
  const stuck = new Map<string, { count: number; latest: string }>();
  for (const [, list] of groupBy(rows, (r) => `${r.airport}|${r.depart}`)) {
    const sorted = [...list].sort((a, b) => a.fetchedOn.localeCompare(b.fetchedOn));
    if (sorted.length < days) continue;
    const tail = sorted.slice(-days);
    const same = tail.every((r) => r.price === tail[0].price);
    const consecutive = tail.every((r, i) => i === 0 || toMs(r.fetchedOn) - toMs(tail[i - 1].fetchedOn) === DAY_MS);
    if (!same || !consecutive) continue;
    const airport = tail[0].airport;
    const last = tail[tail.length - 1].fetchedOn;
    const prev = stuck.get(airport);
    stuck.set(airport, { count: (prev?.count ?? 0) + 1, latest: prev && prev.latest > last ? prev.latest : last });
  }
  return [...stuck].map(([airport, { count, latest }]) => ({
    rule: "airfare-stuck" as const,
    severity: "warn" as const,
    subject: airport,
    date: latest,
    count,
    message: `${airport} 항공권 가격이 ${days}일 연속 같은 출발일이 ${count}개 있습니다 (받아 오기가 멈췄을 수 있음).`,
  }));
}

export function checkMonthly(rows: IndicatorRow[], opts: { today: string; lagMonths?: number }): Issue[] {
  const lag = opts.lagMonths ?? 2;
  const [y, m] = opts.today.split("-").map(Number);
  const index = y * 12 + (m - 1) - lag;
  const expected = `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}`;
  const monthly = rows.filter((r) => /^\d{4}-\d{2}$/.test(r.period));
  const issues: Issue[] = [];
  for (const [series, list] of groupBy(monthly, (r) => r.series)) {
    const periods = list.filter((r) => isNum(r.value)).map((r) => r.period).sort();
    const latest = periods[periods.length - 1] ?? "없음";
    if (latest < expected) {
      issues.push({
        rule: "monthly-missing",
        severity: "warn",
        subject: series,
        date: expected,
        message: `${series} 월 자료가 ${expected} 까지 있어야 하는데 마지막 달은 ${latest} 입니다.`,
        detail: { latest },
      });
    }
  }
  return issues;
}

export function summarize(issues: Issue[]): { hasProblem: boolean; counts: Record<Severity, number> } {
  const counts: Record<Severity, number> = { error: 0, warn: 0, info: 0 };
  for (const i of issues) counts[i.severity]++;
  return { hasProblem: counts.error + counts.warn > 0, counts };
}
