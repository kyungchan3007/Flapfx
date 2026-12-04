// 반응형 점검 리포트 글 만들기 (작업 0430) — responsive.yml 이 쓰는 스크립트
//   입력: Playwright JSON 리포터 결과 파일 · 출력: 리포트 이슈 댓글(body.md) · 텔레그램 한 줄(summary.txt)
//   성공  ✅ 날짜 시각 · 통과 n / n · 걸린 시간 n분
//   실패  ⚠️ 날짜 시각 · 실패 n / 전체 + 실패 목록(페이지 · 폭 · 브라우저 · 어긋난 내용 한 줄) + 담당자 알림
//   끝나지 못함  ⛔ 날짜 시각 · 점검이 끝나지 못함(시간 초과 등) + 실행 링크 (결과 없음 · 깨짐 · 점검 0건 · 전역 오류)
//   접근성 한 줄 (작업 0470): axe.spec 이 결과 JSON 옆 axe/*.json 에 남긴 것을 읽어 댓글 · 텔레그램에 같이 · 읽은 것이 없으면 "접근성 결과 없음"(0 으로 쓰지 않음)
//   날짜 · 시각은 실제 실행 시각을 한국 시간으로 · 받지 못한 숫자는 쓰지 않음 · 재시도로 통과한 칸은 통과
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

const OWNER = "@kyungchan3007";
const KST_MS = 9 * 60 * 60 * 1000;
const ANSI = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*[A-Za-z]`, "g");

/** 한국 시간 "YYYY-MM-DD HH:MM" */
function kstStamp(now) {
  return new Date(now.getTime() + KST_MS).toISOString().slice(0, 16).replace("T", " ");
}

/** 어긋난 내용: 색 코드 지우고 첫 줄만 · 파이프는 이스케이프 */
function firstLine(message) {
  const line = String(message ?? "").replace(ANSI, "").split("\n").map((l) => l.trim()).find(Boolean) ?? "(내용 없음)";
  return line.replaceAll("|", "\\|");
}

/** 결과 트리에서 칸(브라우저 하나의 점검) 모으기: 폭은 가장 가까운 "<n>px" 묶음 이름, 페이지는 점검 제목 앞부분 */
function collectCells(suites, width = "") {
  const cells = [];
  for (const s of suites ?? []) {
    const w = /^\d+px$/.test(s.title ?? "") ? s.title : width;
    for (const sp of s.specs ?? []) {
      for (const t of sp.tests ?? []) {
        const last = (t.results ?? []).at(-1);
        const message = last?.error?.message ?? last?.errors?.[0]?.message;
        cells.push({ page: String(sp.title ?? "").split(" — ")[0], width: w, browser: t.projectName ?? "", status: t.status, message });
      }
    }
    cells.push(...collectCells(s.suites, w));
  }
  return cells;
}

/** 접근성 한 줄 — 수는 (페이지, 규칙) 쌍 (두 폭에서 같이 나와도 1) · 규칙 많은 순 · 페이지는 처음 나온 순 */
function accessibilityLine(scans) {
  if (!scans?.length) return "접근성 결과 없음";
  const pairs = new Map();
  for (const { page, violations } of scans) for (const { id } of violations) pairs.set(JSON.stringify([page, id]), { page, id });
  if (pairs.size === 0) return "접근성 위반 0";
  const byRule = new Map();
  for (const { id } of pairs.values()) byRule.set(id, (byRule.get(id) ?? 0) + 1);
  const rules = [...byRule].sort((a, b) => b[1] - a[1]).map(([id, n]) => `${id} ${n}`).join(" · ");
  const pages = [...new Set([...pairs.values()].map((p) => p.page))].join(", ");
  return `접근성 위반 ${pairs.size} (${rules}) · 페이지 ${pages}`;
}

/** 폴더의 *.json 중 읽을 수 있는 것만 — 폴더가 없으면 null · 깨진 파일은 건너뜀 */
function readScans(dir) {
  if (!existsSync(dir)) return null;
  return readdirSync(dir).filter((f) => f.endsWith(".json")).sort().flatMap((f) => {
    try {
      const scan = JSON.parse(readFileSync(join(dir, f), "utf8"));
      return typeof scan?.page === "string" && Array.isArray(scan.violations) ? [scan] : [];
    } catch {
      return [];
    }
  });
}

/** @param {{results: object|null, now: Date, runUrl: string, axe?: {page: string, violations: {id: string}[]}[]|null}} input */
export function buildResponsiveReport({ results, now, runUrl, axe }) {
  const a11y = accessibilityLine(axe);
  const stamp = kstStamp(now);
  const cells = collectCells(results?.suites).filter((c) => c.status !== "skipped");
  const failed = cells.filter((c) => c.status === "unexpected");
  const failureList = failed.map((c) => `- ${c.page} · ${c.width || "폭 모름"} · ${c.browser} · ${firstLine(c.message)}`);
  const incomplete = cells.length === 0 || (results?.errors ?? []).length > 0;

  if (incomplete) {
    const head = `⛔ ${stamp} · 점검이 끝나지 못함(시간 초과 등)`;
    const body = [head, "", ...(failureList.length ? [...failureList, ""] : []), a11y, "", `실행: ${runUrl}`, "", OWNER].join("\n");
    return { body, summary: `${head} · ${runUrl}\n${a11y}` };
  }

  if (failed.length > 0) {
    const head = `⚠️ ${stamp} · 실패 ${failed.length} / ${cells.length}`;
    return { body: [head, "", ...failureList, "", a11y, "", OWNER].join("\n"), summary: `${head}\n${a11y}` };
  }

  const minutes = Math.max(1, Math.round((results.stats?.duration ?? 0) / 60_000));
  const head = `✅ ${stamp} · 통과 ${cells.length} / ${cells.length} · 걸린 시간 ${minutes}분`;
  return { body: `${head}\n${a11y}`, summary: `${head}\n${a11y}` };
}

/** CLI: <결과 JSON 경로> <출력 폴더> — 결과 파일이 없거나 읽지 못하면 null 로 처리 · 접근성은 결과 파일 옆 axe/ · 실행 링크는 환경변수 RUN_URL */
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [resultsPath, outDir] = process.argv.slice(2);
  let results = null;
  try {
    if (existsSync(resultsPath)) results = JSON.parse(readFileSync(resultsPath, "utf8"));
  } catch {
    results = null;
  }
  const r = buildResponsiveReport({ results, now: new Date(), runUrl: process.env.RUN_URL ?? "", axe: readScans(join(dirname(resultsPath), "axe")) });
  writeFileSync(`${outDir}/body.md`, r.body);
  writeFileSync(`${outDir}/summary.txt`, r.summary);
  console.log(r.summary);
}
