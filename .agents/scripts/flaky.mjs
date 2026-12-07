// e2e 흔들림(flaky) 판정 (작업 0499 3단계) — playwright 는 재시도로 통과한 테스트를 "flaky" 로 적고 종료 코드는 0 이라, 그대로 두면 흔들림이 조용히 통과함
//   여기서 flaky 를 통과로 치지 않음 · .agents/flaky.json(격리 목록: spec · 사유 · 기한)에 있고 기한 안인 spec 만 예외
//   기한이 지난 항목은 flaky 가 없어도 실패(목록 정리 강제) · 실패(unexpected)는 격리 목록에 있어도 실패
//   CLI: node .agents/scripts/flaky.mjs <playwright JSON 보고서> [--today YYYY-MM-DD] → 판정 줄 출력 · ok 가 아니면 종료 1 · 보고서를 읽지 못해도 1
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { ROOT } from "./lib.mjs";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** [{ spec, reason, until }] — 파일 없음 · 깨짐 · 칸 빠짐은 throw (격리 목록이 조용히 비면 안 됨) */
export function readQuarantine(path) {
  if (!existsSync(path)) throw new Error(`격리 목록이 없음: ${path}`);
  let list;
  try {
    list = JSON.parse(readFileSync(path, "utf8"));
  } catch {
    throw new Error(`격리 목록 JSON 이 깨짐: ${path}`);
  }
  if (!Array.isArray(list)) throw new Error("격리 목록은 배열이어야 함");
  for (const [i, x] of list.entries()) {
    if (!x || typeof x.spec !== "string" || x.spec.trim() === "") throw new Error(`격리 목록 ${i + 1}번째: spec 이 비었음`);
    if (typeof x.reason !== "string" || x.reason.trim() === "") throw new Error(`격리 목록 ${x.spec}: 사유가 비었음`);
    if (typeof x.until !== "string" || !DATE.test(x.until)) throw new Error(`격리 목록 ${x.spec}: 기한이 YYYY-MM-DD 가 아님`);
  }
  return list.map(({ spec, reason, until }) => ({ spec, reason, until }));
}

function eachTest(report, visit) {
  const walk = (suite) => {
    for (const spec of suite.specs ?? []) {
      for (const test of spec.tests ?? []) visit(spec, test);
    }
    for (const child of suite.suites ?? []) walk(child);
  };
  for (const suite of report?.suites ?? []) walk(suite);
}

const baseName = (file) => String(file ?? "").split("/").pop();

/** status "unexpected"(실패) 인 테스트 — 폴더는 떼고 파일 이름만 (e2e-failures.mjs 가 알림 글에 씀) */
export function unexpectedTests(report) {
  const out = [];
  eachTest(report, (spec, test) => {
    if (test.status === "unexpected") out.push({ spec: baseName(spec.file), title: spec.title, project: test.projectName });
  });
  return out;
}

/** status "flaky" 인 테스트 — 폴더는 떼고 파일 이름만 */
export function flakyTests(report) {
  const out = [];
  eachTest(report, (spec, test) => {
    if (test.status === "flaky") out.push({ spec: baseName(spec.file), title: spec.title, project: test.projectName });
  });
  return out;
}

export function judge(report, quarantine, today) {
  let unexpected = 0;
  eachTest(report, (_spec, test) => {
    if (test.status === "unexpected") unexpected++;
  });
  const expired = quarantine.filter((q) => q.until < today);
  const valid = new Set(quarantine.filter((q) => q.until >= today).map((q) => q.spec));
  const flaky = flakyTests(report);
  const blocking = flaky.filter((f) => !valid.has(f.spec));
  const allowed = flaky.filter((f) => valid.has(f.spec));
  const lines = [];
  if (unexpected > 0) lines.push(`❌ 실패한 테스트 ${unexpected}개`);
  for (const f of blocking) lines.push(`❌ 흔들림(재시도 끝에 통과) — 격리 목록(.agents/flaky.json) 밖이라 통과로 치지 않음: ${f.spec} · ${f.project ?? ""} · ${f.title}`);
  for (const q of expired) lines.push(`❌ 격리 기한이 지남(${q.until}) — 고치거나 기한을 사유와 함께 늘림: ${q.spec} · ${q.reason}`);
  for (const f of allowed) lines.push(`⚠️  흔들림(격리 목록 안 · 통과): ${f.spec} · ${f.project ?? ""} · ${f.title}`);
  const ok = unexpected === 0 && blocking.length === 0 && expired.length === 0;
  if (ok && lines.length === 0) lines.push("✅ 흔들림 없음");
  return { ok, unexpected, blocking, allowed, expired, lines };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const i = args.indexOf("--today");
  const kst = new Date(Date.now() + 9 * 3_600_000).toISOString().slice(0, 10);
  const today = i >= 0 ? args[i + 1] : kst;
  const path = args.find((a, k) => !a.startsWith("--") && (i < 0 || k !== i + 1));
  try {
    if (!path) throw new Error("사용법: flaky.mjs <보고서.json> [--today YYYY-MM-DD]");
    const report = JSON.parse(readFileSync(path, "utf8"));
    const result = judge(report, readQuarantine(join(ROOT, ".agents", "flaky.json")), today);
    console.log(result.lines.join("\n"));
    process.exit(result.ok ? 0 : 1);
  } catch (e) {
    console.error(`flaky 판정 실패: ${e instanceof Error ? e.message : e}`);
    process.exit(1);
  }
}
