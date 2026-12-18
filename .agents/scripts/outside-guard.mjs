// PreToolUse 훅 — 작업 폴더(저장소) 밖에 쓰는 도구 호출을 실행 전에 막는다 (exit 2 = 차단, 이유는 에이전트에게 전달)
import { homedir } from "node:os";
import { isAbsolute, relative, resolve } from "node:path";

const WRITE_TOOLS = new Set(["Write", "Edit", "MultiEdit", "NotebookEdit"]);
const WRITE_CMDS = new Set(["cp", "mv", "mkdir", "touch", "rm", "ln", "install", "rsync"]);

const expandHome = (p) => p.replace(/^(~|\$HOME|\$\{HOME\})(?=\/|$)/, homedir());
const strip = (t) => t.replace(/^["']|["';)]+$/g, "");

/** 이 프로젝트의 에이전트 기억 폴더 — ~/.claude/projects/(저장소 경로의 기호를 - 로)/memory (사용자 승인 2026-10-29: "규칙에 기억 폴더를 예외로 넣어") */
export const memoryDir = (root) => resolve(homedir(), ".claude", "projects", resolve(root).replace(/[^A-Za-z0-9]/g, "-"), "memory");

const inside = (abs, dir) => {
  const rel = relative(dir, abs);
  return !rel.startsWith("..") && !isAbsolute(rel);
};

/** 경로가 프로젝트 밖인가 (/dev/* · 이 프로젝트의 기억 폴더는 허용) */
export function isOutside(path, root, cwd = root) {
  const p = expandHome(strip(path));
  if (!p || p.startsWith("/dev/")) return false;
  const abs = isAbsolute(p) ? p : resolve(cwd, p);
  if (inside(abs, memoryDir(root))) return false;
  const rel = relative(root, abs);
  return rel.startsWith("..") || isAbsolute(rel);
}

/** heredoc 본문(글자)은 명령이 아니라서 뺀다 — 본문 속 `>/경로` 를 쓰기로 읽어 두 번 막혔음 (작업 0068 · 0069) · 첫 줄(`cat > f <<EOF`)은 남김 */
const stripHeredocs = (command) => command.replace(/(<<-?\s*(["']?)(\w+)\2[^\n]*)\n[\s\S]*?\n[ \t]*\3[ \t]*(?=\n|$)/g, "$1");

const SHELLS = new Set(["sh", "bash", "zsh", "dash"]);
/** 따옴표 안 코드에서 `> "파일"` 로 쓸 수 있는 명령 */
const CODE_CMDS = new Set(["awk", "gawk", "mawk", "perl"]);
const baseName = (w) => w.split("/").pop();

/** 여는 따옴표 다음 자리부터 닫는 자리 — 없으면 -1 */
function closeQuote(s, from, quote, escapes) {
  for (let i = from; i < s.length; i++) {
    if (escapes && s[i] === "\\") i++;
    else if (s[i] === quote) return i;
  }
  return -1;
}

/** `(` 다음 자리부터 짝이 맞는 `)` 자리 (따옴표 안은 건너뜀) — 없으면 -1 */
function closeParen(s, from) {
  let depth = 1;
  for (let i = from; i < s.length; i++) {
    const ch = s[i];
    if (ch === "\\") { i++; continue; }
    if (ch === "'" || ch === '"') { const end = closeQuote(s, i + 1, ch, ch === '"'); if (end > 0) i = end; continue; }
    if (ch === "(") depth++;
    if (ch === ")" && --depth === 0) return i;
  }
  return -1;
}

/**
 * 명령을 셸처럼 읽어 쓰기 대상과 그때의 실행 위치를 모은다 (작업 0612)
 *   따옴표 · 주석 속 글자는 대상이 아님 · 실제로 실행되는 것($() · 백틱 · bash -c · eval · awk 코드)은 안까지 봄
 */
function scan(s, start, root, out) {
  let cwd = start;
  const outer = []; // 괄호로 묶은 명령이 끝나면 되돌릴 실행 위치
  let words = [];
  let cur = "";
  let has = false;
  let expect = null; // 다음 낱말: write = 저장할 파일 · skip = 입력 · 표준 에러

  const add = (text) => { cur += text; has = true; };
  const push = () => {
    if (!has) return;
    if (expect === "write") out.push({ path: cur, cwd });
    else if (!expect) words.push(cur);
    cur = "";
    has = false;
    expect = null;
  };
  const end = () => { push(); expect = null; run(words); words = []; };
  /** s[i] 가 $( 또는 백틱이면 안을 보고 끝 자리를 돌려줌 · 아니면 -1 */
  const substitution = (text, i) => {
    const paren = text[i] === "$" && text[i + 1] === "(";
    if (!paren && text[i] !== "`") return -1;
    const from = i + (paren ? 2 : 1);
    const to = paren ? closeParen(text, from) : closeQuote(text, from, "`", true);
    if (to >= 0) scan(text.slice(from, to), cwd, root, out);
    return to;
  };

  function run(all) {
    const i = all.findIndex((w) => !/^\w+=/.test(w) && w !== "sudo");
    if (i < 0) return;
    const cmd = baseName(all[i]);
    const rest = all.slice(i + 1);
    const args = rest.filter((w) => !w.startsWith("-"));
    if (cmd === "cd") {
      const to = expandHome(args[0] ?? "");
      cwd = !to || /[$`]/.test(to) ? root : resolve(cwd, to); // 알 수 없는 위치는 저장소 최상위로 봄
    }
    const targets = cmd === "tee" ? args : !WRITE_CMDS.has(cmd) ? [] : ["cp", "mv", "ln", "install", "rsync"].includes(cmd) ? args.slice(-1) : args;
    for (const path of targets) out.push({ path, cwd });
    if (cmd === "eval") scan(rest.join(" "), cwd, root, out);
    const shell = all.findIndex((w) => SHELLS.has(baseName(w)));
    const code = shell < 0 ? -1 : all.findIndex((w, j) => j > shell && /^-[a-z]*c$/.test(w));
    if (code > 0 && all[code + 1]) scan(all[code + 1], cwd, root, out);
    const lang = all.findIndex((w) => CODE_CMDS.has(baseName(w)));
    if (lang >= 0) for (const w of all.slice(lang + 1)) for (const m of w.matchAll(/(?:^|[^0-9&<])>>?\s*([^\s|;&<>]+)/g)) out.push({ path: m[1].replace(/["'})]+$/, ""), cwd });
  }

  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    const next = s[i + 1];
    if (ch === "\\") { if (next !== "\n" && next !== undefined) add(next); i++; continue; }
    if (ch === "'") {
      const ansi = cur.endsWith("$");
      const to = closeQuote(s, i + 1, "'", ansi);
      if (to < 0) { add(ch); continue; }
      add(s.slice(i + 1, to));
      i = to;
      continue;
    }
    if (ch === '"') {
      const to = closeQuote(s, i + 1, '"', true);
      if (to < 0) { add(ch); continue; }
      const text = s.slice(i + 1, to);
      add("");
      for (let j = 0; j < text.length; j++) {
        if (text[j] === "\\" && /["\\$`\n]/.test(text[j + 1] ?? "")) { if (text[j + 1] !== "\n") add(text[j + 1]); j++; continue; }
        const done = substitution(text, j);
        if (done >= 0) { add("$()"); j = done; } else add(text[j]);
      }
      i = to;
      continue;
    }
    const done = substitution(s, i);
    if (done >= 0) { add("$()"); i = done; continue; }
    if (ch === "#" && !has) { while (i + 1 < s.length && s[i + 1] !== "\n") i++; continue; }
    if (ch === "\n" || ch === ";" || ch === "|") { end(); continue; }
    if (ch === "&" && next !== ">") { end(); continue; }
    if (/\s/.test(ch)) { push(); continue; }
    if (ch === "(") { end(); outer.push(cwd); continue; }
    if (ch === ")") { end(); cwd = outer.pop() ?? cwd; continue; }
    if ((ch === "<" || ch === ">") && next === "(") {
      const to = closeParen(s, i + 2);
      if (to >= 0) { scan(s.slice(i + 2, to), cwd, root, out); add("$()"); i = to; continue; }
    }
    if (ch === "<") {
      push();
      while (s[i + 1] === "<" || s[i + 1] === "-" || s[i + 1] === "&") i++;
      expect = "skip";
      continue;
    }
    if (ch === ">" || ch === "&") {
      const fd = ch === "&" || /^\d+$/.test(cur); // 2> · &> 는 예전처럼 보지 않음
      if (fd) { if (ch === "&") { push(); i++; } else { cur = ""; has = false; } } else push();
      if (s[i + 1] === ">") i++;
      expect = fd ? "skip" : "write";
      if (s[i + 1] === "&") { expect = "skip"; i++; } else if (s[i + 1] === "|") i++;
      continue;
    }
    add(ch);
  }
  end();
}

/** Bash 명령의 쓰기 대상과 실행 위치: 리다이렉션 · tee · cp/mv/mkdir/touch/rm/ln 인자 */
function writes(command, cwd, root) {
  const out = [];
  scan(stripHeredocs(command), cwd, root, out);
  return out.filter((w) => w.path);
}

/** Bash 명령에서 쓰기 대상 경로만 뽑는다 */
export const writeTargets = (command) => writes(command, "/", "/").map((w) => w.path);

export function decide(event, root) {
  const input = event.tool_input ?? {};
  if (WRITE_TOOLS.has(event.tool_name)) {
    const p = input.file_path ?? input.notebook_path;
    if (p && isOutside(p, root)) return `작업 폴더 밖에 쓰려고 합니다: ${p} — 저장소 안(예: .tmp/)에 쓰세요`;
  }
  if (event.tool_name === "Bash" && input.command) {
    const bad = writes(input.command, event.cwd || root, root).filter((w) => isOutside(w.path, root, w.cwd)).map((w) => w.path);
    if (bad.length) return `작업 폴더 밖에 쓰는 명령입니다: ${bad.join(", ")} — 임시 파일·로그도 저장소 안(예: .tmp/)에 쓰세요`;
  }
  return null;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  let raw = "";
  process.stdin.on("data", (c) => (raw += c));
  process.stdin.on("end", () => {
    let event = {};
    try { event = JSON.parse(raw || "{}"); } catch { process.exit(0); }
    const root = process.env.CLAUDE_PROJECT_DIR || event.cwd || process.cwd();
    const reason = decide(event, root);
    if (reason) { process.stderr.write(`[작업 폴더 규칙] ${reason}\n`); process.exit(2); }
    process.exit(0);
  });
}
