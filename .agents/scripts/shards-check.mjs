// e2e 조각(샤딩) 합치기 판정 (작업 0499 8단계) — 조각 보고서가 빠지거나 합친 결과가 비어도 통과로 치지 않음
//   조각 보고서는 조각마다 blob-report-<번호>/ 폴더(1 부터 total 까지)로 내려받아 둠 · 폴더 안에 파일이 하나 이상 있어야 도착한 것
//   CLI: node .agents/scripts/shards-check.mjs <폴더> <조각 수> [합친 보고서.json] → 판정 줄 · 하나라도 ok 가 아니면 종료 1 · 합친 보고서를 못 읽어도 1
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export function checkShards(dir, total) {
  if (!Number.isInteger(total) || total < 1) throw new Error(`조각 수가 올바르지 않음: ${total}`);
  const present = [];
  const missing = [];
  const empty = [];
  for (let n = 1; n <= total; n++) {
    const folder = join(dir, `blob-report-${n}`);
    if (!existsSync(folder) || !statSync(folder).isDirectory()) missing.push(n);
    else if (readdirSync(folder).length === 0) empty.push(n);
    else present.push(n);
  }
  const lines = [];
  if (missing.length > 0) lines.push(`❌ e2e 조각 보고서가 없음: ${missing.join(", ")}번 (조각 작업이 실패했거나 올리지 못함)`);
  if (empty.length > 0) lines.push(`❌ e2e 조각 보고서가 비어 있음: ${empty.join(", ")}번`);
  const ok = missing.length === 0 && empty.length === 0;
  if (ok) lines.push(`✅ e2e 조각 ${total}개 모두 도착`);
  return { ok, present, missing, empty, lines };
}

export function checkMerged(report, { min = 1 } = {}) {
  if (report === null || typeof report !== "object") return { ok: false, tests: 0, lines: ["❌ 합친 e2e 보고서를 읽지 못함"] };
  let tests = 0;
  const walk = (suite) => {
    for (const spec of suite.specs ?? []) tests += (spec.tests ?? []).length;
    for (const child of suite.suites ?? []) walk(child);
  };
  for (const suite of report.suites ?? []) walk(suite);
  const ok = tests >= min;
  return { ok, tests, lines: [ok ? `✅ 합친 e2e 테스트 ${tests}개` : `❌ 합친 e2e 보고서의 테스트가 ${tests}개 (최소 ${min}개) — 비어 있으면 통과로 치지 않음`] };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [dir, total, merged] = process.argv.slice(2);
  let ok = true;
  try {
    const shards = checkShards(dir, Number(total));
    console.log(shards.lines.join("\n"));
    ok = shards.ok;
    if (merged) {
      let report = null;
      try {
        report = JSON.parse(readFileSync(merged, "utf8"));
      } catch {
        /* 못 읽으면 checkMerged 가 실패로 침 */
      }
      const m = checkMerged(report);
      console.log(m.lines.join("\n"));
      ok = ok && m.ok;
    }
  } catch (e) {
    console.error(`조각 판정 실패: ${e instanceof Error ? e.message : e}`);
    ok = false;
  }
  process.exit(ok ? 0 : 1);
}
