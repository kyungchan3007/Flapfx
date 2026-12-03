// PreToolUse 훅 — 에이전트가 git 훅을 건너뛰는 명령을 막는다 (exit 2 = 차단 · 작업 0451). 사람이 터미널에서 치는 것은 막지 않음
//   막음: git commit --no-verify · -n · git push --no-verify · HUSKY=0 · core.hooksPath 설정 · 해제(작업 0452 · 읽기는 통과)
//   훅 스스로 고장 나면 통과시킨다 — 훅 때문에 일이 멈추지 않게
import { realpathSync } from "node:fs";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";
import { segments, words } from "./e2e-guard.mjs";

const GLOBAL_WITH_VALUE = new Set(["-C", "-c", "--git-dir", "--work-tree", "--namespace"]);
const SHORT_WITH_VALUE = "mFCct"; // git commit 의 짧은 옵션 중 값을 받는 것 — 뒤 글자는 값
const LONG_WITH_VALUE = new Set(["--message", "--file", "--author", "--date", "--template", "--reuse-message", "--reedit-message", "--fixup", "--squash", "--trailer"]);

/** git commit · push 인자에 훅 건너뛰기가 있는지 */
function skips(sub, args) {
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--") return false;
    if (a === "--no-verify") return true;
    if (sub !== "commit") continue;
    if (LONG_WITH_VALUE.has(a)) { i++; continue; }
    if (!/^-[A-Za-z]/.test(a)) continue;
    for (let j = 1; j < a.length; j++) {
      if (a[j] === "n") return true;
      if (SHORT_WITH_VALUE.includes(a[j])) { if (j === a.length - 1) i++; break; }
      if (a[j] === "S" || a[j] === "u") break; // 값이 붙어 오는 옵션
    }
  }
  return false;
}

/** git config 인자가 core.hooksPath 를 바꾸는지 — 읽기(--get · 값 없음)는 아님 */
function changesHooksPath(args) {
  const at = args.findIndex((a) => /^core\.hookspath$/i.test(a));
  if (at < 0) return false;
  if (args.some((a) => /^(?:--get(?:-all|-regexp)?|get|--list|-l)$/.test(a))) return false;
  if (args.some((a) => /^(?:--unset(?:-all)?|unset|set|--add|--replace-all)$/.test(a))) return true;
  return args.slice(at + 1).some((a) => !a.startsWith("-") && !/^\d?>/.test(a));
}

/** @returns {string|null} 막는 이유 · null 이면 통과 */
export function decideBypass(event) {
  if (event.tool_name !== "Bash") return null;
  const command = event.tool_input?.command;
  if (!command) return null;
  for (const seg of segments(command)) {
    const w = words(seg);
    let i = 0;
    while (i < w.length && (/^[A-Za-z_][A-Za-z0-9_]*=/.test(w[i]) || ["env", "export", "time", "command", "exec", "nohup", "sudo"].includes(w[i]))) {
      if (w[i] === "HUSKY=0") return "HUSKY=0 은 git 훅을 끕니다";
      i++;
    }
    if (basename(w[i] ?? "") !== "git") continue;
    i++;
    while (i < w.length && w[i].startsWith("-")) {
      if (/^core\.hookspath=/i.test(w[i + 1] ?? "") && w[i] === "-c") return "core.hooksPath 를 바꾸면 git 훅이 꺼집니다";
      i += GLOBAL_WITH_VALUE.has(w[i]) ? 2 : 1;
    }
    const sub = w[i];
    if (sub === "config" && changesHooksPath(w.slice(i + 1))) return "core.hooksPath 를 바꾸면 git 훅이 꺼집니다";
    if ((sub === "commit" || sub === "push") && skips(sub, w.slice(i + 1))) return `git ${sub} 에서 훅 건너뛰기(--no-verify${sub === "commit" ? " · -n" : ""})`;
  }
  return null;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let raw = "";
  process.stdin.on("data", (c) => (raw += c));
  process.stdin.on("end", () => {
    try {
      const reason = decideBypass(JSON.parse(raw || "{}"));
      if (reason) { process.stderr.write(`[git 훅 우회 금지] ${reason} — 검사가 실패하면 고치고 다시 하세요. 꼭 필요하면 사람이 터미널에서 합니다.\n`); process.exit(2); }
    } catch {
      // 훅이 고장 나도 일을 막지 않음
    }
    process.exit(0);
  });
}
