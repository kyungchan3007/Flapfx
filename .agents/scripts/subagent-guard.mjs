// PreToolUse · UserPromptSubmit 훅 — 팀 자리의 넓은 읽기를 자리 서브에이전트로 보낸다 (exit 2 = 차단 · 작업 0606)
//   규칙(team.md 공통 · 자리별 role.md): CI 로그는 직접 읽지 않는다 · builder · test 는 한 작업에서 검색 두 번까지
//   팀 자리만: OpenRig 가 넣는 OPENRIG_SESSION_NAME 으로 구별 · 사람 세션 · geo · review 는 막지 않음
//   서브에이전트 안의 호출(훅 입력에 agent_type)은 막지도 세지도 않음
//   검색 횟수는 Agent 도구 호출 · 새 지시(UserPromptSubmit) 때 0 으로
//   훅 스스로 고장 나면(예외 · 파일 오류) 통과시킨다 — 훅 때문에 일이 멈추지 않게
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { words } from "./e2e-guard.mjs";

/** 자리 → 읽기 서브에이전트 */
export const READER = {
  "dev-lead@hav": "log-reader",
  "dev-builder@hav": "code-finder",
  "dev-test@hav": "spec-reader",
  "dev-data@hav": "data-reader",
};
/** 검색 횟수를 세는 자리 */
const SEARCH_SEATS = new Set(["dev-builder@hav", "dev-test@hav"]);
/** 한 작업에서 직접 해도 되는 검색 수 */
export const SEARCH_LIMIT = 2;
const SEARCH_CMDS = new Set(["grep", "egrep", "fgrep", "rg", "ag", "find"]);
const PREFIX = new Set(["env", "time", "nohup", "command", "exec", "sudo"]);
const AGENT_TOOLS = new Set(["Agent", "Task"]);

/** heredoc 본문은 명령이 아니라 뺀다 */
const stripHeredocs = (s) => s.replace(/(<<-?\s*(["']?)(\w+)\2[^\n]*)\n[\s\S]*?\n[ \t]*\3[ \t]*(?=\n|$)/g, "$1");

/** 명령을 조각으로 — ; · && · || · 줄바꿈으로 나누고, 조각마다 파이프 단계 목록 (따옴표 안은 자르지 않음) */
export function pipelines(command) {
  const out = [];
  let stages = [];
  let cur = "";
  let quote = null;
  const s = stripHeredocs(command ?? "");
  const endStage = () => { stages.push(cur); cur = ""; };
  const endPipe = () => { endStage(); if (stages.some((x) => x.trim())) out.push(stages); stages = []; };
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (quote) { if (ch === quote) quote = null; cur += ch; continue; }
    if (ch === "'" || ch === '"') { quote = ch; cur += ch; continue; }
    if (ch === "\n" || ch === ";") { endPipe(); continue; }
    if ((ch === "&" || ch === "|") && s[i + 1] === ch) { endPipe(); i++; continue; }
    if (ch === "|") { endStage(); continue; }
    cur += ch;
  }
  endPipe();
  return out;
}

/** 단계의 명령 낱말 — 앞의 VAR=값 · env 같은 접두어 · cd 는 건너뜀 */
function commandWords(stage) {
  const w = words(stage.trim());
  let i = 0;
  while (i < w.length && (PREFIX.has(w[i]) || /^[A-Za-z_][A-Za-z0-9_]*=/.test(w[i]))) i++;
  return w.slice(i);
}

/** CI 로그를 직접 읽는 명령인가 */
export function isLogRead(command) {
  for (const stages of pipelines(command)) {
    for (const stage of stages) {
      const w = commandWords(stage);
      if (w[0] !== "gh") continue;
      if (w[1] === "run" && w[2] === "view" && w.some((x) => x === "--log" || x === "--log-failed")) return true;
      if (w[1] === "api" && w.slice(2).some((x) => /\/logs\/?(\?|$)/.test(x))) return true;
    }
  }
  return false;
}

/** 이 도구 호출이 검색 몇 번인가 (0 또는 1) — 파이프 뒤 걸러내기는 세지 않음 */
export function searchCount(event) {
  const tool = event?.tool_name;
  if (tool === "Grep" || tool === "Glob") return 1;
  if (tool !== "Bash") return 0;
  for (const stages of pipelines(event?.tool_input?.command)) {
    const w = commandWords(stages[0]);
    if (SEARCH_CMDS.has(w[0])) return 1;
    if (w[0] === "git" && w[1] === "grep") return 1;
  }
  return 0;
}

/**
 * 판정 — { reason: 막을 이유 | null, count: 새 검색 횟수 }
 *   event: 훅 입력 · seat: OPENRIG_SESSION_NAME · count: 지금까지 센 검색 수
 */
export function decide(event, seat, count = 0) {
  if (event?.hook_event_name === "UserPromptSubmit") return { reason: null, count: 0 };
  const reader = READER[seat];
  if (!reader || event?.agent_type) return { reason: null, count };
  if (AGENT_TOOLS.has(event?.tool_name)) return { reason: null, count: 0 };
  const how = `Agent 도구(subagent_type: ${reader})에 무엇을 읽을지 · 알고 싶은 것 · 범위 셋만 적어 맡기세요`;
  if (event?.tool_name === "Bash" && isLogRead(event?.tool_input?.command)) {
    return { reason: `CI 로그는 직접 읽지 않습니다. ${how}`, count };
  }
  if (!SEARCH_SEATS.has(seat)) return { reason: null, count };
  const n = searchCount(event);
  if (!n) return { reason: null, count };
  if (count >= SEARCH_LIMIT) {
    return { reason: `이 작업에서 검색이 ${SEARCH_LIMIT + 1}번째입니다. 더 찾을 것은 ${how}. 서브에이전트를 한 번 부르면 다시 셉니다`, count };
  }
  return { reason: null, count: count + n };
}

/** 세션별 검색 횟수 파일 */
export function statePath(root, sessionId) {
  return join(root, ".tmp", "hook-state", `subagent-${String(sessionId).replace(/[^A-Za-z0-9_-]/g, "_")}.json`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  let raw = "";
  process.stdin.on("data", (c) => (raw += c));
  process.stdin.on("end", () => {
    try {
      const seat = process.env.OPENRIG_SESSION_NAME;
      if (READER[seat]) {
        const event = JSON.parse(raw || "{}");
        const root = process.env.CLAUDE_PROJECT_DIR || event.cwd || process.cwd();
        const file = statePath(root, event.session_id ?? "none");
        let count = 0;
        try { count = JSON.parse(readFileSync(file, "utf8")).count ?? 0; } catch { count = 0; }
        const r = decide(event, seat, count);
        if (r.count !== count) {
          mkdirSync(join(root, ".tmp", "hook-state"), { recursive: true });
          writeFileSync(file, JSON.stringify({ count: r.count }));
        }
        if (r.reason) { process.stderr.write(`[서브에이전트 규칙] ${r.reason}\n`); process.exit(2); }
      }
    } catch {
      // 훅이 고장 나도 일을 막지 않음
    }
    process.exit(0);
  });
}
