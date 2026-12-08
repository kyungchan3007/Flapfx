// develop 전체 e2e 가 실패했을 때 텔레그램에 보낼 글 (작업 0499 5단계 · develop-e2e.yml 이 부름)
//   실패(unexpected) spec 이름(이름순 · 중복 없음) · 흔들림(flaky) spec 이름 · 실행 주소 — 하나도 못 찾으면 "찾지 못함" 한 줄 (알림이 비지 않게)
//   CLI: node .agents/scripts/e2e-failures.mjs <보고서.json> <실행 주소> → 글을 stdout 으로 · 보고서를 못 읽어도 종료 0 (알림은 막지 않음)
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { flakyTests, unexpectedTests } from "./flaky.mjs";

const names = (list) => [...new Set(list.map((x) => x.spec))].sort();

export function failureText(report, { runUrl, title } = {}) {
  const usable = report !== null && typeof report === "object";
  const failed = usable ? names(unexpectedTests(report)) : [];
  const flaky = usable ? names(flakyTests(report)) : [];
  const lines = [title || "develop 전체 e2e 실패"];
  if (failed.length > 0) lines.push("실패한 spec:", ...failed.map((n) => `- ${n}`));
  if (flaky.length > 0) lines.push("흔들린 spec(재시도 끝에 통과):", ...flaky.map((n) => `- ${n}`));
  if (failed.length === 0 && flaky.length === 0) lines.push("실패한 spec 을 보고서에서 찾지 못함");
  if (runUrl) lines.push(runUrl);
  return lines.join("\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [path, runUrl] = process.argv.slice(2);
  let report = null;
  try {
    report = JSON.parse(readFileSync(path, "utf8"));
  } catch {
    /* 보고서를 못 읽어도 알림은 보냄 */
  }
  console.log(failureText(report, { runUrl }));
}
