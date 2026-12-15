// 작업 0497 — 데이터 검증 코드 검사 규칙 (순수 함수 · 입출력만 · 읽기 · 네트워크 없음)
// 행 모양은 src/db/schema.ts 의 열 그대로 · D1 을 JSON 으로 읽으면 빈 값은 null
export type Severity = "error" | "warn" | "info";
export type RuleId = "fx-missing" | "fx-zero" | "fx-empty" | "fx-jump" | "fx-fallback" | "airfare-stuck" | "monthly-missing" | "d1-reads-high" | "d1-writes-high" | "d1-usage-missing";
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

/** D1 무료 요금제 하루 한도(행) */
export const D1_READ_LIMIT = 5_000_000;
export const D1_WRITE_LIMIT = 100_000;
const D1_WARN_RATIO = 0.7;

const field = (v: unknown, key: string): unknown => (typeof v === "object" && v !== null ? (v as Record<string, unknown>)[key] : undefined);
const count = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : null);
const grouped = (n: number) => n.toLocaleString("en-US");
/** 공개 이슈에 올라가는 글 — 따옴표 안 값은 가리고 · 코드 표시를 깨는 문자는 빼고 앞 80자 */
const queryText = (q: string) => q.replace(/'[^']*('|$)/g, "'?'").replaceAll("`", "").replace(/\s+/g, " ").trim().slice(0, 80);

/** D1 사용량 — info 는 `wrangler d1 info --json`, top 은 `d1 insights --json` · 못 받은 값은 "받지 못함"(지어내지 않음) */
export function checkD1Usage(info: unknown, top: unknown): { lines: string[]; issues: Issue[] } {
  const lines: string[] = [];
  const issues: Issue[] = [];
  const missing: string[] = [];
  const base = { subject: "hav-db", date: null };
  const usage = [
    { name: "읽은 행", key: "rows_read_24h", limit: D1_READ_LIMIT, rule: "d1-reads-high" },
    { name: "쓴 행", key: "rows_written_24h", limit: D1_WRITE_LIMIT, rule: "d1-writes-high" },
  ] as const;
  for (const { name, key, limit, rule } of usage) {
    const rows = count(field(info, key));
    if (rows === null) {
      missing.push(name);
      lines.push(`- 최근 24시간 ${name}: 받지 못함`);
      continue;
    }
    const pct = Math.round((rows / limit) * 1000) / 10;
    const text = `최근 24시간 ${name}: ${grouped(rows)} (하루 한도 ${grouped(limit)} 의 ${pct}%)`;
    lines.push(`- ${text}`);
    if (rows > limit * D1_WARN_RATIO) issues.push({ ...base, rule, severity: "warn", message: `D1 ${text} · ${D1_WARN_RATIO * 100}% 를 넘었습니다.` });
  }
  if (!Array.isArray(top)) {
    missing.push("많이 읽은 쿼리");
    lines.push("- 많이 읽은 쿼리: 받지 못함");
  } else if (top.length === 0) {
    lines.push("- 많이 읽은 쿼리: 없음");
  } else {
    lines.push("- 많이 읽은 쿼리 (위 5개)");
    for (const item of top.slice(0, 5)) {
      const query = field(item, "query");
      const rows = count(field(item, "totalRowsRead"));
      lines.push(`  - ${rows === null ? "받지 못함" : `${grouped(rows)}행`}: \`${typeof query === "string" ? queryText(query) : "받지 못함"}\``);
    }
  }
  if (missing.length) issues.push({ ...base, rule: "d1-usage-missing", severity: "info", message: `D1 사용량 받지 못함: ${missing.join(" · ")}` });
  return { lines, issues };
}

export function summarize(issues: Issue[]): { hasProblem: boolean; counts: Record<Severity, number> } {
  const counts: Record<Severity, number> = { error: 0, warn: 0, info: 0 };
  for (const i of issues) counts[i.severity]++;
  return { hasProblem: counts.error + counts.warn > 0, counts };
}

// 작업 0571 — LLM 의견 · 비용 (가격 기준: Haiku 5.5 · 프롬프트 10만 토큰 이하 · 2026-12-15 · 바뀌면 이 상수만 고침)
export const LLM_MODEL = "claude-haiku-5-5";
export const LLM_PRICE_PER_MTOK = { input: 0.1, output: 0.5 };
export type LlmUsage = { input_tokens: number; output_tokens: number };

/** 응답 본문에서 글 블록만 꺼냄 · 글이 없으면 text null (끊긴 이유 stopReason 은 그대로) */
export function llmText(body: { content?: { type: string; text?: string; thinking?: string }[]; stop_reason?: string | null }): { text: string | null; stopReason: string | null } {
  const text = (body.content ?? [])
    .filter((c) => c.type === "text")
    .map((c) => c.text ?? "")
    .join("")
    .trim();
  return { text: text || null, stopReason: body.stop_reason ?? null };
}

export function llmCost(usage: LlmUsage, usdKrw: number | null): { usd: number; krw: number | null } {
  const usd = (usage.input_tokens * LLM_PRICE_PER_MTOK.input + usage.output_tokens * LLM_PRICE_PER_MTOK.output) / 1_000_000;
  return { usd, krw: usdKrw === null ? null : usd * usdKrw };
}

export function llmCostLine(usage: LlmUsage, usdKrw: number | null): string {
  const { usd, krw } = llmCost(usage, usdKrw);
  const won = krw === null ? "" : ` (약 ${krw < 100 ? krw.toFixed(1) : Math.round(krw).toLocaleString("en-US")}원)`;
  return `- 비용: $${usd.toFixed(4)}${won} · 입력 ${usage.input_tokens.toLocaleString("en-US")} · 출력 ${usage.output_tokens.toLocaleString("en-US")} 토큰 · ${LLM_MODEL}`;
}

/** USD 중 날짜가 가장 늦은 baseRate / unit · 값 없음(null · 0)은 건너뜀 */
export function latestUsdKrw(rows: FxRow[]): number | null {
  const usd = rows.filter((r) => r.currency === "USD" && isNum(r.baseRate) && r.baseRate > 0).sort((a, b) => b.date.localeCompare(a.date));
  const r = usd[0];
  return r && r.baseRate !== null ? r.baseRate / (r.unit || 1) : null;
}
