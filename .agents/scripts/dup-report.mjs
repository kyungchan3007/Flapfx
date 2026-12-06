// 중복 코드 댓글 만들기 (작업 0453 · 0489) — dup-report.yml 이 부름 · 막지 않고 기록만
//   jscpd JSON → 머지한 PR 에 달 댓글 글. 이번 푸시에서 바뀐 파일이 들어간 중복 (full 이면 전체 요약) · 없으면 "중복 코드: 없음"
//   node .agents/scripts/dup-report.mjs --json <리포트> [--changed <목록 파일>] [--full] [--pr <번호>]   (env GITHUB_REPOSITORY · GITHUB_SHA) → 표준 출력 = 댓글 글
import { createHash } from "node:crypto";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

export const TOP = 15;

/** jscpd 리포트 → [{ a, b, lines, key }] 큰 것부터 · 경로는 저장소 기준 */
export function readClones(report, root = process.cwd()) {
  const side = (f) => ({
    path: (f.name.startsWith("/") ? relative(root, f.name) : f.name).split(sep).join("/"),
    start: f.startLoc.line,
    end: f.endLoc.line,
  });
  return (report.duplicates ?? [])
    .map((d) => {
      const a = side(d.firstFile);
      const b = side(d.secondFile);
      // 줄 번호는 밀리므로 빼고, 파일 쌍과 겹친 내용으로 같은 중복을 알아봄
      const content = String(d.fragment ?? `${d.lines}:${d.tokens}`).replace(/\s+/g, "");
      const key = createHash("sha1").update(`${[a.path, b.path].sort().join("|")}|${content}`).digest("hex").slice(0, 12);
      return { a, b, lines: d.lines, key };
    })
    .sort((x, y) => y.lines - x.lines || x.a.path.localeCompare(y.a.path));
}

/** 바뀐 파일이 들어간 중복 */
export function pickChanged(clones, changed) {
  const set = new Set(changed);
  return clones.filter((c) => set.has(c.a.path) || set.has(c.b.path));
}

export const lineLink = (repo, sha, s) => `https://github.com/${repo}/blob/${sha}/${s.path.split("/").map(encodeURIComponent).join("/")}#L${s.start}-L${s.end}`;

/** 공통으로 뺀다면 둘 자리 (판단은 사람) */
export function suggestPlace(pathA, pathB) {
  const [a, b] = [pathA, pathB].map((p) => p.split("/"));
  if (a[0] !== b[0] || a[1] !== b[1]) return "packages (@hav/ui · @hav/shared)";
  const base = `${a[0]}/${a[1]}`;
  if (a[0] === "packages") return `${base} 안 공통`;
  if (a[3] === "features" && b[3] === "features" && a[4] === b[4]) return `${base}/src/features/${a[4]} 도메인 공통`;
  return `${base}/src/shared`;
}

function item(c, repo, sha) {
  const part = (s) => `[${s.path} ${s.start}~${s.end}줄](${lineLink(repo, sha, s)})`;
  return [
    `<!-- dup:${c.key} -->`,
    `#### 겹친 ${c.lines}줄`,
    `- ${part(c.a)} ↔ ${part(c.b)}`,
    `- 공통 후보 위치: ${suggestPlace(c.a.path, c.b.path)}`,
    "- [ ] 공통으로 뺌",
    "- [ ] 그대로 둠 (이유: )",
  ].join("\n");
}

/** 댓글 글 · 중복이 없어도 "없음" 한 줄 (작업 0489) */
export function buildComment({ clones, changed = [], full = false, repo, sha, pr, top = TOP }) {
  const found = full ? clones : pickChanged(clones, changed);
  const from = [pr ? `PR #${pr}` : null, `커밋 [${sha.slice(0, 8)}](https://github.com/${repo}/commit/${sha})`].filter(Boolean).join(" · ");
  if (found.length === 0) return [full ? "### 지금 있는 중복 코드: 없음" : "### 중복 코드: 없음", `- 출처: ${from}`, "- 기준: 10줄 · 70토큰 이상 같은 코드"].join("\n") + "\n";
  const shown = found.slice(0, top);
  return [
    full ? `### 지금 있는 중복 전체 요약: ${found.length}건` : `### 중복 코드 후보: ${found.length}건`,
    `- 출처: ${from}`,
    found.length > shown.length ? `- 큰 것부터 ${shown.length}건만 표시 · 전체 ${found.length}건` : null,
    "",
    shown.map((c) => item(c, repo, sha)).join("\n\n"),
  ]
    .filter((l) => l !== null)
    .join("\n") + "\n";
}

function main(argv) {
  const opt = (name) => {
    const i = argv.indexOf(`--${name}`);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  const read = (file) => (file && existsSync(file) ? readFileSync(file, "utf8") : "");
  const body = buildComment({
    clones: readClones(JSON.parse(readFileSync(opt("json"), "utf8"))),
    changed: read(opt("changed")).split("\n").filter(Boolean),
    full: argv.includes("--full"),
    repo: process.env.GITHUB_REPOSITORY,
    sha: process.env.GITHUB_SHA,
    pr: opt("pr") || undefined,
  });
  // 표준 출력 = 댓글 글 (중복이 없어도 "없음")
  process.stdout.write(body);
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
