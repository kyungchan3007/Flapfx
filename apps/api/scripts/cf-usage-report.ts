// 작업 0632 — 운영 하루 사용량 집계 · 부하 예산 (순수 함수 · 요청과 출력은 cf-usage.ts)
import { SEED_WRITES } from "./staging-plan.ts";

export const LIMITS = { requests: 100_000, rowsRead: 5_000_000, rowsWritten: 100_000 }; // 계정 합계 · 하루(UTC)
export const QUERY_LIMIT = 10_000;
const WORKERS = "workersInvocationsAdaptive";
const D1 = "d1AnalyticsAdaptiveGroups";
const DAY = 86_400_000;

type MetricName = keyof typeof LIMITS;
const NAMES: MetricName[] = ["requests", "rowsRead", "rowsWritten"];
const LABELS: Record<MetricName, string> = { requests: "Worker 요청", rowsRead: "D1 읽기", rowsWritten: "D1 쓰기" };

export type Metric = { total: number | null; prod: number | null; staging: number | null; ratio: number | null };
export type Budget = { prodMax: number | null; todayUsed: number | null; budget: number | null };
type Day = { date: string } & Record<MetricName, Metric>;
export type Report = { ok: true; days: Day[]; truncated: string[]; budget: Record<MetricName, Budget> } | { ok: false; error: string };
export type Targets = { workers: { prod: string[]; staging: string[] }; databases: { prod: string[]; staging: string[] } };
type Row = { sum?: Record<string, unknown>; dimensions?: Record<string, string> };

export function usageDates(now: Date, days = 8): string[] {
  return Array.from({ length: days }, (_, i) => new Date(now.getTime() - (days - 1 - i) * DAY).toISOString().slice(0, 10));
}

export function usageQuery(): string {
  const args = `(limit: ${QUERY_LIMIT}, filter: { date_geq: $start, date_leq: $end })`;
  return `query Usage($accountTag: string!, $start: Date!, $end: Date!) {
  viewer {
    accounts(filter: { accountTag: $accountTag }) {
      ${WORKERS}${args} { sum { requests } dimensions { date scriptName } }
      ${D1}${args} { sum { rowsRead rowsWritten } dimensions { date databaseId } }
    }
  }
}`;
}

export function missingEnv(env: Record<string, string | undefined>): string[] {
  return ["CF_ANALYTICS_TOKEN", "CLOUDFLARE_ACCOUNT_ID"].filter((name) => !env[name]);
}

// 줄이 없거나 값이 하나라도 빠지면 일부만 더하지 않고 없음(null)
function total(rows: Row[], field: MetricName): number | null {
  if (rows.length === 0 || rows.some((r) => !Number.isFinite(r.sum?.[field]))) return null;
  return rows.reduce((sum, r) => sum + (r.sum![field] as number), 0);
}

function metric(rows: Row[], field: MetricName, key: string, targets: Targets["workers"]): Metric {
  const share = (names: string[]) => total(rows.filter((r) => names.includes(r.dimensions?.[key] ?? "")), field);
  const all = total(rows, field);
  return { total: all, prod: share(targets.prod), staging: share(targets.staging), ratio: all === null ? null : all / LIMITS[field] };
}

// 예산 = 한도 − 지난 날 운영 최대 × 2 − 오늘(마지막 날) 계정이 쓴 양
function budgetOf(days: Day[], name: MetricName, cut: boolean): Budget {
  const past = days.slice(0, -1).map((d) => d[name].prod);
  const prodMax = !cut && past.length > 0 && past.every((v) => v !== null) ? Math.max(...(past as number[])) : null;
  const todayUsed = cut ? null : (days.at(-1)?.[name].total ?? null);
  const budget = prodMax === null || todayUsed === null ? null : LIMITS[name] - prodMax * 2 - todayUsed;
  return { prodMax, todayUsed, budget };
}

export function buildReport(response: unknown, opts: Targets & { dates: string[] }): Report {
  const body = response as { data?: { viewer?: { accounts?: Record<string, unknown>[] } }; errors?: { message?: string }[] | null } | null;
  if (body?.errors?.length) return { ok: false, error: body.errors.map((e) => e.message ?? "알 수 없는 오류").join(" · ") };
  const account = body?.data?.viewer?.accounts?.[0];
  const workers = account?.[WORKERS];
  const databases = account?.[D1];
  if (!Array.isArray(workers) || !Array.isArray(databases)) return { ok: false, error: "응답에 사용량 자료가 없음" };

  const on = (rows: Row[], date: string) => rows.filter((r) => r.dimensions?.date === date);
  const days = opts.dates.map((date) => ({
    date,
    requests: metric(on(workers, date), "requests", "scriptName", opts.workers),
    rowsRead: metric(on(databases, date), "rowsRead", "databaseId", opts.databases),
    rowsWritten: metric(on(databases, date), "rowsWritten", "databaseId", opts.databases),
  }));
  const workersCut = workers.length >= QUERY_LIMIT;
  const d1Cut = databases.length >= QUERY_LIMIT;
  return {
    ok: true,
    days,
    truncated: [...(workersCut ? [WORKERS] : []), ...(d1Cut ? [D1] : [])],
    budget: {
      requests: budgetOf(days, "requests", workersCut),
      rowsRead: budgetOf(days, "rowsRead", d1Cut),
      rowsWritten: budgetOf(days, "rowsWritten", d1Cut),
    },
  };
}

const num = (value: number | null) => (value === null ? "없음" : value.toLocaleString("en-US"));
const cell = (m: Metric) =>
  `${num(m.total)}${m.ratio === null ? "" : ` (${(m.ratio * 100).toFixed(1)}%)`} · 운영 ${num(m.prod)} · 스테이징 ${num(m.staging)}`;

const kst = (at: Date) => `${new Date(at.getTime() + 9 * 3_600_000).toISOString().slice(0, 16).replace("T", " ")} KST`;

// 예산은 조회 시점까지의 사용량만 뺌 — 언제 읽은 값인지와 시험 자료가 잡혔는지를 함께 알림
function readingNotes(days: Day[], now: Date): string[] {
  const seeded = days.at(-1)?.rowsWritten.staging ?? 0;
  return [
    `조회 시각 ${kst(now)} · 이 시각 뒤에 쓴 양은 빠져 있음 · 부하 시작 직전에 다시 읽기`,
    ...(seeded < SEED_WRITES ? ["주의: 시험 자료가 아직 집계되지 않았을 수 있음 (오늘 스테이징 D1 쓰기가 시험 자료 양보다 적음)"] : []),
  ];
}

export function formatReport(report: Report, opts: { secrets?: string[]; now?: Date } = {}): string {
  const lines = report.ok
    ? [
        "날짜는 UTC (하루는 09:00 KST 시작) · 괄호는 계정 하루 한도 대비",
        ...report.days.flatMap((day) => [day.date, ...NAMES.map((n) => `  ${LABELS[n]}: ${cell(day[n])}`)]),
        "부하 예산 = 한도 − 운영 최대값(오늘 제외) × 2 − 오늘 쓴 양",
        ...NAMES.map((n) => {
          const b = report.budget[n];
          return `  ${LABELS[n]}: 운영 최대 ${num(b.prodMax)} · 오늘 ${num(b.todayUsed)} · 예산 ${num(b.budget)}`;
        }),
        ...report.truncated.map((name) => `주의: ${name} 결과가 조회 상한에 닿아 잘렸을 수 있음`),
        ...readingNotes(report.days, opts.now ?? new Date()),
      ]
    : [`사용량을 받지 못함: ${report.error}`];
  return (opts.secrets ?? []).filter(Boolean).reduce((text, secret) => text.replaceAll(secret, "***"), lines.join("\n"));
}
