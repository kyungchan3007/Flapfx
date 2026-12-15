// GitHub Actions(data-check.yml)가 부름: D1 에서 읽은 JSON → 코드 검사 → (키 있으면) LLM 한마디 → 마크다운 리포트(표준 출력)
//   node --experimental-strip-types apps/api/scripts/data-check.ts <입력 폴더> <출력 폴더>
//   입력 폴더: fx.json · airfare.json · monthly.json (wrangler d1 execute --json 출력 또는 행 배열)
//     d1-info.json · d1-top.json (wrangler d1 info · insights --json · 없거나 깨지면 "받지 못함") — D1 사용량은 LLM 에 넘기지 않음
//   출력 폴더: summary.txt(텔레그램 글) · has-problem(true | false)
// 키 · 토큰은 환경 변수로만 읽고 출력하지 않음 · LLM 응답은 리포트에 인용으로만 붙임(실행 흐름에 쓰지 않음)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  type AirfareRow,
  type FxRow,
  type IndicatorRow,
  type Issue,
  type LlmUsage,
  LLM_MODEL,
  checkAirfare,
  checkD1Usage,
  checkFx,
  checkMonthly,
  kstToday,
  latestUsdKrw,
  llmCostLine,
  llmText,
  summarize,
} from "./data-check-rules.ts";

const [inDir, outDir] = process.argv.slice(2);
if (!inDir || !outDir) throw new Error("사용법: data-check.ts <입력 폴더> <출력 폴더>");

/** wrangler 출력([{results: [...]}]) 또는 행 배열 둘 다 받음 */
function readRows<T>(name: string): T[] {
  const parsed: unknown = JSON.parse(readFileSync(join(inDir, name), "utf8"));
  if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === "object" && parsed[0] !== null && "results" in parsed[0]) {
    return (parsed as { results?: T[] }[]).flatMap((r) => r.results ?? []);
  }
  return parsed as T[];
}

/** 못 받아도 검사는 계속 */
function readOptional(name: string): unknown {
  try {
    return JSON.parse(readFileSync(join(inDir, name), "utf8"));
  } catch {
    return null;
  }
}

const today = kstToday(new Date());
const fxRows = readRows<FxRow>("fx.json");
const airRows = readRows<AirfareRow>("airfare.json");
const monthlyRows = readRows<IndicatorRow>("monthly.json");

const issues: Issue[] = [...checkFx(fxRows, { today }), ...checkAirfare(airRows), ...checkMonthly(monthlyRows, { today })];
const d1 = checkD1Usage(readOptional("d1-info.json"), readOptional("d1-top.json"));
const allIssues = [...issues, ...d1.issues];
const { hasProblem, counts } = summarize(allIssues);

const ICON: Record<Issue["severity"], string> = { error: "오류", warn: "주의", info: "참고" };
const line = (i: Issue) => `- [${ICON[i.severity]}] ${i.message}`;

/** LLM 에 줄 최근 값 요약 — 받은 값만 · 지어내지 않음 */
function recentValues(): string {
  const out: string[] = [];
  const byCurrency = new Map<string, FxRow[]>();
  for (const r of fxRows) byCurrency.set(r.currency, [...(byCurrency.get(r.currency) ?? []), r]);
  for (const [cur, list] of byCurrency) {
    const tail = [...list].sort((a, b) => a.date.localeCompare(b.date)).slice(-3);
    out.push(`환율 ${cur}: ${tail.map((r) => `${r.date}=${r.baseRate ?? "빈 값"}(${r.source})`).join(", ")}`);
  }
  const latestMonth = new Map<string, string>();
  for (const r of monthlyRows) if (r.value !== null && r.period > (latestMonth.get(r.series) ?? "")) latestMonth.set(r.series, r.period);
  for (const [series, period] of latestMonth) out.push(`월 자료 ${series}: 마지막 ${period}`);
  return out.join("\n");
}

async function llmNote(): Promise<{ text: string | null; costLine: string | null }> {
  const none = { text: null, costLine: null };
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return none;
  try {
    const prompt = [
      `오늘(한국 기준)은 ${today} 입니다. 아래는 환율 · 항공권 · 월 자료의 코드 검사 결과와 최근 값입니다.`,
      "공휴일 때문에 생긴 빠짐인지 · 주의할 점이 있는지 한국어로 3문장 이내로만 알려 주세요. 주어진 숫자 밖의 값은 지어내지 마세요.",
      "",
      "검사 결과:",
      issues.length ? issues.map(line).join("\n") : "- 이상 없음",
      "",
      "최근 값:",
      recentValues(),
    ].join("\n");
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: LLM_MODEL, max_tokens: 4000, output_config: { effort: "low" }, messages: [{ role: "user", content: prompt }] }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) {
      process.stderr.write(`LLM 호출 실패: HTTP ${res.status} (건너뜀)\n`);
      return none;
    }
    const body = (await res.json()) as Parameters<typeof llmText>[0] & { usage?: LlmUsage };
    const { text, stopReason } = llmText(body);
    if (!text) process.stderr.write(`LLM 글 없음: stop_reason=${stopReason ?? "없음"}\n`);
    const costLine = body.usage ? llmCostLine(body.usage, latestUsdKrw(fxRows)) : null;
    return { text, costLine };
  } catch (e) {
    process.stderr.write(`LLM 호출 실패: ${e instanceof Error ? e.name : "오류"} (건너뜀)\n`);
    return none;
  }
}

const note = await llmNote();
const report = [
  `# 데이터 검증 · ${today}`,
  "",
  `- 결과: ${hasProblem ? "문제 있음" : "이상 없음"} (오류 ${counts.error} · 주의 ${counts.warn} · 참고 ${counts.info})`,
  `- 읽은 행: 환율 ${fxRows.length} · 항공권 ${airRows.length} · 월 자료 ${monthlyRows.length}`,
  "",
  "## 코드 검사",
  ...(allIssues.length ? allIssues.map(line) : ["- 이상 없음"]),
  "",
  "## D1 사용량",
  ...d1.lines,
  "",
  "## LLM 의견",
  ...(note.text ? note.text.split("\n").map((l) => `> ${l}`) : ["- 건너뜀 (키 없음 · 호출 실패 · 글 없음)"]),
  ...(note.costLine ? [note.costLine] : []),
  "",
].join("\n");

const shown = allIssues.filter((i) => i.severity !== "info");
const telegram = hasProblem
  ? [`데이터 검증 ${today}: 문제 ${shown.length}건`, ...shown.slice(0, 10).map(line), ...(shown.length > 10 ? [`... 외 ${shown.length - 10}건`] : [])].join("\n")
  : `데이터 검증 ${today}: 이상 없음`;

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "summary.txt"), telegram);
writeFileSync(join(outDir, "has-problem"), String(hasProblem));
process.stdout.write(report);
