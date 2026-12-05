// 커밋 메시지 검사 (작업 0451) — 첫 줄 형식 · 서명 줄 금지. 쓰는 곳: .husky/commit-msg
import { readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SUBJECTS = [
  /^작업 \d{4}: \S/,
  /^운영 반영 \d{4}-\d{2}-\d{2} \(\d+\): \S/,
  /^운영 v\d/,
  /^Merge /,
  /^Revert "/,
  /^되돌림: \S/,
  /^(?:(?:build|chore)\([\w-]+\): )?[Bb]ump /, // dependabot
];

const SIGNATURE = /^\s*(?:co-authored-by:|(?:🤖\s*)?generated with\b)/im;

const GUIDE = [
  "허용하는 첫 줄:",
  "  작업 NNNN: 요약   (패치는 '작업 NNNN: 패치(버그|보안): 요약')",
  "  운영 반영 YYYY-MM-DD (n): 내용",
  "  운영 v<버전>",
  '  Merge … · Revert "…" · 되돌림: … · Bump …',
].join("\n");

/** 통과하면 null · 막으면 안내 글 */
export function checkMessage(text) {
  const lines = [];
  for (const line of text.split("\n")) {
    if (/^# -+ >8 -+/.test(line)) break; // git commit -v 의 잘라내는 선 아래는 메시지가 아님
    if (!line.startsWith("#")) lines.push(line);
  }
  const body = lines.join("\n").trim();
  if (SIGNATURE.test(body)) return `서명 줄(Co-Authored-By · Generated with)은 넣지 않습니다.\n${GUIDE}`;
  const subject = body.split("\n")[0] ?? "";
  if (SUBJECTS.some((re) => re.test(subject))) return null;
  return `커밋 메시지 첫 줄 형식이 맞지 않습니다: ${subject || "(비어 있음)"}\n${GUIDE}`;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const problem = checkMessage(readFileSync(process.argv[2], "utf8"));
  if (problem) {
    console.error(`[커밋 메시지 검사] ${problem}`);
    process.exitCode = 1;
  }
}
