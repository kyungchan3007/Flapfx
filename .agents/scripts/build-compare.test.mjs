// 결과물 비교 테스트 (작업 0425 추가) — node --test .agents/scripts/build-compare.test.mjs
//   빌드는 돌리지 않고 작은 가짜 결과 폴더로 만든다. 같으면 e2e 건너뜀 · 다르거나 실패하면 전체 e2e (애매하면 돌림)
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { MASK_PATTERNS, compareBuilds, compareDecision, compareFromGit, shouldCompareBuilds } from "./build-compare.mjs";

const made = [];
/** 가짜 결과 폴더 — files: { 상대경로: 내용 } */
function out(files) {
  const dir = mkdtempSync(join(tmpdir(), "build-compare-"));
  made.push(dir);
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), text);
  }
  return dir;
}
test.after(() => made.forEach((d) => rmSync(d, { recursive: true, force: true })));

const SITE = { "index.html": "<html>홈</html>", "_next/static/chunks/app.js": "console.log(1)", "robots.txt": "User-agent: *" };

test("두 결과가 같으면 같음 · 건너뜀", () => {
  const r = compareBuilds({ baseDir: out(SITE), headDir: out({ ...SITE }) });
  assert.equal(r.same, true);
  assert.deepEqual([r.changed, r.added, r.removed], [[], [], []]);
  const d = compareDecision({ baseDir: out(SITE), headDir: out({ ...SITE }), baseBuildOk: true, headBuildOk: true });
  assert.equal(d.needed, false);
  assert.match(d.reason, /e2e 건너뜀/);
  assert.match(d.reason, /결과물 같음/);
});

test("파일 하나만 달라도 전체 · 달라진 경로를 알려 줌", () => {
  const head = { ...SITE, "_next/static/chunks/app.js": "console.log(2)" };
  const r = compareBuilds({ baseDir: out(SITE), headDir: out(head) });
  assert.equal(r.same, false);
  assert.deepEqual(r.changed, ["_next/static/chunks/app.js"]);
  const d = compareDecision({ baseDir: out(SITE), headDir: out(head), baseBuildOk: true, headBuildOk: true });
  assert.equal(d.needed, true);
  assert.match(d.reason, /e2e 전체/);
  assert.match(d.reason, /1개/);
  assert.match(d.reason, /_next\/static\/chunks\/app\.js/);
});

test("파일이 하나 더 생기거나 없어져도 전체", () => {
  const added = compareBuilds({ baseDir: out(SITE), headDir: out({ ...SITE, "new.js": "x" }) });
  assert.equal(added.same, false);
  assert.deepEqual(added.added, ["new.js"]);
  const { "robots.txt": _gone, ...rest } = SITE;
  const removed = compareBuilds({ baseDir: out(SITE), headDir: out(rest) });
  assert.equal(removed.same, false);
  assert.deepEqual(removed.removed, ["robots.txt"]);
  const d = compareDecision({ baseDir: out(SITE), headDir: out(rest), baseBuildOk: true, headBuildOk: true });
  assert.equal(d.needed, true);
});

test("빌드가 실패했거나 결과가 비었으면 전체 (애매하면 돌림)", () => {
  const fail = compareDecision({ baseDir: out(SITE), headDir: out(SITE), baseBuildOk: true, headBuildOk: false });
  assert.equal(fail.needed, true);
  assert.match(fail.reason, /e2e 전체/);
  assert.match(fail.reason, /빌드 실패/);
  const baseFail = compareDecision({ baseDir: out(SITE), headDir: out(SITE), baseBuildOk: false, headBuildOk: true });
  assert.equal(baseFail.needed, true);
  const empty = compareDecision({ baseDir: out({}), headDir: out({}), baseBuildOk: true, headBuildOk: true });
  assert.equal(empty.needed, true); // 아무것도 안 만들어진 두 폴더를 "같음"으로 보면 안 됨
  const missing = compareDecision({ baseDir: join(tmpdir(), "build-compare-없는-폴더"), headDir: out(SITE), baseBuildOk: true, headBuildOk: true });
  assert.equal(missing.needed, true);
});

test("빌드마다 바뀌는 값(경로 · 내용)만 다르면 빼고 비교해 같음 · 건너뜀", () => {
  const maskPatterns = [/build-[a-z0-9]{6}/g]; // 빌드 번호
  const a = { "index.html": '<script src="/_next/static/build-abc123/main.js"></script>', "_next/static/build-abc123/main.js": "run('build-abc123')", "robots.txt": "ok" };
  const b = { "index.html": '<script src="/_next/static/build-xyz789/main.js"></script>', "_next/static/build-xyz789/main.js": "run('build-xyz789')", "robots.txt": "ok" };
  const raw = compareBuilds({ baseDir: out(a), headDir: out(b) });
  assert.equal(raw.same, false); // 가리지 않으면 다름
  const masked = compareBuilds({ baseDir: out(a), headDir: out(b), maskPatterns });
  assert.equal(masked.same, true);
  const d = compareDecision({ baseDir: out(a), headDir: out(b), baseBuildOk: true, headBuildOk: true, maskPatterns });
  assert.equal(d.needed, false);
  // 가린 뒤에도 진짜 내용이 다르면 다름
  const real = compareBuilds({ baseDir: out(a), headDir: out({ ...b, "robots.txt": "changed" }), maskPatterns });
  assert.equal(real.same, false);
  assert.deepEqual(real.changed, ["robots.txt"]);
});

test("바이너리 파일도 해시로 비교한다", () => {
  const baseDir = out({});
  const headDir = out({});
  writeFileSync(join(baseDir, "a.png"), Buffer.from([0, 1, 2, 255]));
  writeFileSync(join(headDir, "a.png"), Buffer.from([0, 1, 3, 255]));
  const r = compareBuilds({ baseDir, headDir });
  assert.deepEqual(r.changed, ["a.png"]);
});

test("비교할지 정함: main 대상 · 의존성과 e2e 불필요 파일뿐 · lockfile 판정이 필요 → 비교", () => {
  const files = ["package-lock.json", ".agents/specs/0425/plan.md", ".github/workflows/x.yml"];
  const r = shouldCompareBuilds({ files, decision: { needed: true, full: false }, labels: [], target: "main" });
  assert.equal(r.compare, true);
  assert.ok(!r.reason.includes("\n"));
});

test("앱 소스와 의존성이 함께 바뀌면 비교 없이 전체", () => {
  const files = ["package-lock.json", "apps/web/src/app/page.tsx"];
  const r = shouldCompareBuilds({ files, decision: { needed: true, full: false }, labels: [], target: "main" });
  assert.equal(r.compare, false);
  assert.match(r.reason, /비교 없이|소스/);
});

test("full-e2e 라벨 · lockfile 판정 불필요 · main 아닌 대상은 비교하지 않는다", () => {
  const files = ["package-lock.json"];
  assert.equal(shouldCompareBuilds({ files, decision: { needed: true, full: true }, labels: ["full-e2e"], target: "main" }).compare, false);
  assert.equal(shouldCompareBuilds({ files, decision: { needed: false, full: false }, labels: [], target: "main" }).compare, false); // 빌드 없이 바로 건너뜀
  assert.equal(shouldCompareBuilds({ files, decision: { needed: true, full: false }, labels: [], target: "develop" }).compare, false);
});

test("package.json 의존성 줄만 바뀐 경우도 비교 대상", () => {
  const r = shouldCompareBuilds({ files: ["apps/web/package.json", "package-lock.json"], decision: { needed: true, full: false }, labels: [], target: "main" });
  assert.equal(r.compare, true);
});

// ───────── 7단계: 실제 빌드에서 드러난 빌드마다 바뀌는 값 (6단계 실측) ─────────
//   MASK_PATTERNS(내보낸 목록)는 경로 · 내용 가리기, normalizeRsc: true 는 RSC 줄 번호 · 참조 번호 · 줄 순서 정규화
const REAL = { maskPatterns: MASK_PATTERNS, normalizeRsc: true };
const same = (a, b, opts = REAL) => compareBuilds({ baseDir: out(a), headDir: out(b), ...opts });

const README = (t) => `This folder contains the built output assets for the worker "tripfx-api" generated at ${t}.`;
const rsc = (rows) => rows.join("\n") + "\n";
const ROWS_A = [
  '20:I[53755,["$13","$14"],"AnalyticsScript"]',
  '1f:["$","$L20",null,{}]',
  '21:["$","h2",null,{"className":"font-sans"}]',
  '22:["$","p",null,{"data-rate":1350}]',
];
// 줄 순서가 바뀌고 줄 앞 번호 · $L 참조 번호가 달라진 같은 내용
const ROWS_B = [
  '22:["$","p",null,{"data-rate":1350}]',
  '21:["$","h2",null,{"className":"font-sans"}]',
  '25:I[53755,["$13","$14"],"AnalyticsScript"]',
  '1f:["$","$L25",null,{}]',
];

test("MASK_PATTERNS 가 내보내진 RegExp 목록이다", () => {
  assert.ok(Array.isArray(MASK_PATTERNS) && MASK_PATTERNS.length > 0);
  for (const re of MASK_PATTERNS) assert.ok(re instanceof RegExp && re.global, "g 플래그가 있어야 모두 바뀜");
});

test("API README.md 의 'generated at <시각>' 만 다르면 같음", () => {
  const r = same({ "README.md": README("2026-12-02T03:31:01.713Z"), "index.js": "a" }, { "README.md": README("2026-12-02T07:43:39.328Z"), "index.js": "a" });
  assert.equal(r.same, true);
  // 시각 말고 다른 글이 바뀌면 다름
  const diff = same({ "README.md": README("2026-12-02T03:31:01.713Z") }, { "README.md": README("2026-12-02T07:43:39.328Z").replace("tripfx-api", "other") });
  assert.equal(diff.same, false);
});

test("HTML 안 역슬래시 형태 buildId(\\\"b\\\":\\\"21자\\\")만 다르면 같음", () => {
  const html = (id) => `<html><script>self.__next_f.push([1,"{\\"p\\":\\"$undefined\\",\\"d\\":\\"$undefined\\",\\"b\\":\\"${id}\\"}"])</script></html>`;
  const r = same({ "404.html": html("ggujzaidMDCQt3dJQKBJe") }, { "404.html": html("xn1206CBLq0zfUWvj468V") });
  assert.equal(r.same, true);
  // 바깥 따옴표만 쓴 형태 · 폴더 이름도 같이 가림
  const txt = (id) => `x,"p":"$undefined","b":"${id}"}`;
  assert.equal(same({ "a.txt": txt("ggujzaidMDCQt3dJQKBJe") }, { "a.txt": txt("xn1206CBLq0zfUWvj468V") }).same, true);
});

test("RSC(.txt) 줄 앞 번호 · $L 참조 번호 · 줄 순서만 다르면 같음", () => {
  const r = same({ "about.txt": rsc(ROWS_A) }, { "about.txt": rsc(ROWS_B) });
  assert.equal(r.same, true);
  assert.deepEqual(r.changed, []);
  // 정규화를 켜지 않으면 다름 (켜야만 같음)
  assert.equal(same({ "about.txt": rsc(ROWS_A) }, { "about.txt": rsc(ROWS_B) }, { maskPatterns: MASK_PATTERNS }).same, false);
});

test("RSC 안 실제 값(숫자 하나 · 글자 하나)이 다르면 다름 — 정규화가 진짜 차이를 가리지 않는다", () => {
  const numberChanged = ROWS_B.map((l) => l.replace("1350", "1351"));
  const r = same({ "about.txt": rsc(ROWS_A) }, { "about.txt": rsc(numberChanged) });
  assert.equal(r.same, false);
  assert.deepEqual(r.changed, ["about.txt"]);
  const textChanged = ROWS_B.map((l) => l.replace("font-sans", "font-serif"));
  assert.equal(same({ "about.txt": rsc(ROWS_A) }, { "about.txt": rsc(textChanged) }).same, false);
  // 줄 하나가 없어지거나 늘어도 다름
  assert.equal(same({ "about.txt": rsc(ROWS_A) }, { "about.txt": rsc(ROWS_B.slice(1)) }).same, false);
  assert.equal(same({ "about.txt": rsc(ROWS_A) }, { "about.txt": rsc([...ROWS_B, '30:["$","li",null,{}]']) }).same, false);
});

test("정규화는 .html · .txt 에만 — .js 는 줄 순서만 바뀌어도 다름", () => {
  const a = "const a=1;\nconst b=2;\n";
  const b = "const b=2;\nconst a=1;\n";
  assert.equal(same({ "chunk.js": a }, { "chunk.js": b }).same, false);
});

// HTML 안에 든 RSC 글(self.__next_f.push) — 줄은 \n 글자로 이어진 한 문자열이다
const pushHtml = (rows) => `<html><body><script>self.__next_f.push([1,${JSON.stringify(rsc(rows))}])</script></body></html>`;

test("HTML 안 RSC 글: 실제 값이 다르면 다름 (구현이 html 정규화를 못 해도 이 기대값은 같음)", () => {
  const changed = ROWS_B.map((l) => l.replace("1350", "1351"));
  const r = same({ "about.html": pushHtml(ROWS_A) }, { "about.html": pushHtml(changed) });
  assert.equal(r.same, false);
  assert.deepEqual(r.changed, ["about.html"]);
});

test("HTML 안 RSC 글: 번호 · 참조 · 줄 순서만 다르면 같음 (원하는 동작 — 구현이 html 정규화를 못 하면 '다름 → e2e' 가 기대값)", () => {
  const r = same({ "about.html": pushHtml(ROWS_A) }, { "about.html": pushHtml(ROWS_B) });
  assert.equal(r.same, true);
});

test("실제 모양 한 벌: 시각 · buildId · RSC 번호가 함께 달라도 같음 · 한 곳만 진짜 다르면 다름", () => {
  const site = (id, rows, t) => ({
    "README.md": README(t),
    "index.html": `<script src="/_next/static/${id}/b.js"></script>`,
    [`_next/static/${id}/b.js`]: "run()",
    "about.txt": rsc(rows).replace("$undefined", `$undefined","b":"${id}`),
    "chunks/app.js": "console.log(1)",
  });
  const A = site("ggujzaidMDCQt3dJQKBJe", ROWS_A, "2026-12-02T03:31:01.713Z");
  const B = site("xn1206CBLq0zfUWvj468V", ROWS_B, "2026-12-02T07:43:39.328Z");
  assert.equal(same(A, B).same, true);
  const d = compareDecision({ baseDir: out(A), headDir: out({ ...B, "chunks/app.js": "console.log(2)" }), baseBuildOk: true, headBuildOk: true, ...REAL });
  assert.equal(d.needed, true);
  assert.match(d.reason, /chunks\/app\.js/);
  const ok = compareDecision({ baseDir: out(A), headDir: out(B), baseBuildOk: true, headBuildOk: true, ...REAL });
  assert.equal(ok.needed, false);
});

// ───────── 9단계: 6 · 8단계 실제 파일 모양 (줄인 것) ─────────
//   실제 .txt 에는 번호 없는 힌트 줄(':HL[...]')이 대부분이고, I[...] 안 참조는 "$2a" 처럼 L 이 없고,
//   HTML 의 self.__next_f.push 조각은 빌드마다 다르게 쪼개진다(같은 행 모음이 7조각 ↔ 6조각).
const HINT1 = ':HL["/_next/static/chunks/407kaw37nsvc-.css","style"]';
const HINT2 = ':HL["/_next/static/chunks/2dbe1v66pe2b0.css","style"]';
const rowsX = (ref, id) => [
  HINT1,
  `${id}:I[71653,["$15","$16","${ref}"],"default"]`,
  '0:{"P":null,"c":["","currencies","AED"],"q":"","i":false}',
  HINT2,
  '2:["$","html",null,{"lang":"ko"}]',
  '3:["$","p",null,{"data-rate":360.7}]',
];
// 같은 내용: 번호 · 참조 번호가 다르고 줄 순서가 다름
const rowsA = rowsX("$2a", "2a");
const rowsB = [...rowsX("$2b", "2b")].reverse();

test("(a) 번호 없는 ':HL[...]' 힌트 줄이 섞인 .txt 가 번호 · 순서만 다르면 같음", () => {
  const r = same({ "currencies/AED.txt": rsc(rowsA) }, { "currencies/AED.txt": rsc(rowsB) });
  assert.equal(r.same, true);
});

test("(a) 힌트 줄의 실제 값(css 파일 이름)이 다르면 다름", () => {
  const changed = rowsB.map((l) => l.replace("2dbe1v66pe2b0", "9zzzzzzzzzzzz"));
  assert.equal(same({ "currencies/AED.txt": rsc(rowsA) }, { "currencies/AED.txt": rsc(changed) }).same, false);
  // 힌트 줄이 하나 없어져도 다름
  assert.equal(same({ "currencies/AED.txt": rsc(rowsA) }, { "currencies/AED.txt": rsc(rowsB.filter((l) => l !== HINT1)) }).same, false);
});

test("(b) L 없는 \"$2a\" 참조 번호만 다르면 같음", () => {
  const a = [HINT1, '5:I[22016,["$15","$16","$2d"],""]'];
  const b = [HINT1, '5:I[22016,["$15","$16","$2e"],""]'];
  assert.equal(same({ "x.txt": rsc(a) }, { "x.txt": rsc(b) }).same, true);
});

test("(b) 참조가 아닌 글 · 숫자는 가리지 않는다 (달러 표시 · 소수 · 모듈 번호)", () => {
  const base = [HINT1, '5:["$","span",null,{"children":"$12 부터"}]'];
  assert.equal(same({ "x.txt": rsc(base) }, { "x.txt": rsc([HINT1, '5:["$","span",null,{"children":"1 부터"}]']) }).same, false);
  assert.equal(same({ "x.txt": rsc([HINT1, '5:["$","p",null,{"data-rate":360.7}]']) }, { "x.txt": rsc([HINT1, '5:["$","p",null,{"data-rate":360.8}]']) }).same, false);
  assert.equal(same({ "x.txt": rsc([HINT1, '5:I[71653,["$15"],"default"]']) }, { "x.txt": rsc([HINT1, '5:I[71654,["$15"],"default"]']) }).same, false); // 모듈 번호가 달라지면 다름
});

// HTML: 같은 행 모음을 다른 조각 수로 나눈 두 모양
const html = (chunks) => `<html><body>${chunks.map((c) => `<script>self.__next_f.push([1,${JSON.stringify(c)}])</script>`).join("")}</body></html>`;
const joinRows = (rows) => rsc(rows);
const splitInto = (rows, sizes) => {
  const out = [];
  let i = 0;
  for (const s of sizes) { out.push(rows.slice(i, i + s).join("\n") + "\n"); i += s; }
  return out;
};

test("(c) HTML push 조각 쪼개짐만 다르면 같음 (같은 행 모음을 다른 조각 수로)", () => {
  const six = html(splitInto(rowsA, [1, 1, 1, 1, 1, 1])); // 6조각
  const three = html(splitInto(rowsB, [4, 1, 1])); // 3조각 · 번호 · 참조 · 순서도 다름
  assert.equal(same({ "currencies/AED.html": six }, { "currencies/AED.html": three }).same, true);
});

test("(c) 조각이 줄 중간에서 끊겨도(한 행이 두 조각에 걸침) 이어 붙여 같음", () => {
  const joined = joinRows(rowsA);
  const cut = Math.floor(joined.length / 2);
  const split = html([joined.slice(0, cut), joined.slice(cut)]);
  assert.equal(same({ "a.html": html([joined]) }, { "a.html": split }).same, true);
});

test("(d) HTML: 조각 쪼개짐 · 번호가 달라도 실제 값이 다르면 다름", () => {
  const changed = rowsB.map((l) => l.replace("360.7", "360.8"));
  const r = same({ "currencies/AED.html": html(splitInto(rowsA, [3, 3])) }, { "currencies/AED.html": html(splitInto(changed, [4, 1, 1])) });
  assert.equal(r.same, false);
  assert.deepEqual(r.changed, ["currencies/AED.html"]);
  // 행이 하나 더 있어도 다름
  const more = html(splitInto([...rowsB, '9:["$","li",null,{}]'], [4, 2, 1]));
  assert.equal(same({ "a.html": html(splitInto(rowsA, [3, 3])) }, { "a.html": more }).same, false);
});

test("(d) HTML 의 RSC 밖 글이 다르면 다름", () => {
  const a = html(splitInto(rowsA, [3, 3]));
  const b = html(splitInto(rowsB, [2, 4])).replace("<body>", '<body class="x">');
  assert.equal(same({ "a.html": a }, { "a.html": b }).same, false);
});

test("(d) 실제 모양 한 벌 사이트: 번호 · 참조 · 조각 · buildId 가 다르고 값은 같음 → 같음 · 값 하나 다르면 다름", () => {
  const site = (id, rows, sizes) => ({
    "currencies/AED.txt": rsc(rows),
    "currencies/AED.html": html(splitInto(rows, sizes)),
    [`_next/static/${id}/_buildManifest.js`]: "m()",
    "chunks/app.js": "console.log(1)",
  });
  const A = site("ggujzaidMDCQt3dJQKBJe", rowsA, [1, 1, 1, 1, 1, 1]);
  const B = site("xn1206CBLq0zfUWvj468V", rowsB, [4, 1, 1]);
  assert.equal(same(A, B).same, true);
  const d = compareDecision({ baseDir: out(A), headDir: out(site("xn1206CBLq0zfUWvj468V", rowsB.map((l) => l.replace("360.7", "360.9")), [4, 1, 1])), baseBuildOk: true, headBuildOk: true, ...REAL });
  assert.equal(d.needed, true);
  assert.match(d.reason, /currencies\/AED\.(txt|html)/);
});

// ───────── 11단계: HTML 의 async script 태그 나열 순서 (10단계 실측) ─────────
//   같은 스크립트 집합인데 빌드마다 <script src="/_next/static/chunks/….js" async=""> 의 나열 순서가 바뀐다.
const asyncTag = (name) => `<script src="/_next/static/chunks/${name}.js" async=""></script>`;
const page = (head, tags, tail = "") => `<html><head>${head}${tags.join("")}</head><body>${tail}</body></html>`;
const NAMES = ["0cdwaouaa6k98", "0ys3y7hy2z_g4", "1quqvqnn_72m5"];
const asyncPage = (names, head = '<link rel="stylesheet" href="/_next/static/chunks/a.css"/>') => page(head, names.map(asyncTag));

test("① 같은 async script 태그 집합이 순서만 다르면 같음", () => {
  const r = same({ "about.html": asyncPage(NAMES) }, { "about.html": asyncPage([NAMES[2], NAMES[0], NAMES[1]]) });
  assert.equal(r.same, true);
  assert.deepEqual(r.changed, []);
  // 순서 정규화는 normalizeRsc 를 켠 비교에서만 (끄면 다름)
  assert.equal(same({ "about.html": asyncPage(NAMES) }, { "about.html": asyncPage([NAMES[1], NAMES[0], NAMES[2]]) }, { maskPatterns: MASK_PATTERNS }).same, false);
});

test("① 순서만 다른 async script 와 RSC 조각 · 번호 차이가 함께 있어도 같음", () => {
  const withRsc = (names, rows, sizes) =>
    page('<meta charSet="utf-8"/>', names.map(asyncTag), splitInto(rows, sizes).map((c) => `<script>self.__next_f.push([1,${JSON.stringify(c)}])</script>`).join(""));
  const r = same({ "currencies/AED.html": withRsc(NAMES, rowsA, [1, 1, 1, 1, 1, 1]) }, { "currencies/AED.html": withRsc([NAMES[1], NAMES[2], NAMES[0]], rowsB, [4, 1, 1]) });
  assert.equal(r.same, true);
});

test("② async 스크립트 하나가 다른 이름으로 바뀌면 다름 (chunk 이름은 내용 해시)", () => {
  const r = same({ "about.html": asyncPage(NAMES) }, { "about.html": asyncPage([NAMES[0], NAMES[1], "9zzzzzzzzzzzz"]) });
  assert.equal(r.same, false);
  assert.deepEqual(r.changed, ["about.html"]);
});

test("② async 스크립트가 늘거나 줄어도 다름", () => {
  assert.equal(same({ "a.html": asyncPage(NAMES) }, { "a.html": asyncPage([...NAMES, "0newchunk0000"]) }).same, false);
  assert.equal(same({ "a.html": asyncPage(NAMES) }, { "a.html": asyncPage(NAMES.slice(1)) }).same, false);
  // 같은 이름이 한 번 더 들어간 것도 집합이 아니라 개수까지 같아야 함
  assert.equal(same({ "a.html": asyncPage(NAMES) }, { "a.html": asyncPage([...NAMES, NAMES[0]]) }).same, false);
});

test("③ async 가 아닌 script · 다른 태그 · 속성은 그대로 비교 (순서도)", () => {
  const plain = (name) => `<script src="/_next/static/chunks/${name}.js"></script>`;
  const mk = (tags) => page('<meta charSet="utf-8"/>', tags);
  // async 속성이 빠진 스크립트는 async 집합에 섞이면 안 됨
  assert.equal(same({ "a.html": mk([asyncTag(NAMES[0]), asyncTag(NAMES[1])]) }, { "a.html": mk([asyncTag(NAMES[0]), plain(NAMES[1])]) }).same, false);
  // async 아닌 script 끼리는 순서가 바뀌어도 다름
  assert.equal(same({ "a.html": mk([plain(NAMES[0]), plain(NAMES[1])]) }, { "a.html": mk([plain(NAMES[1]), plain(NAMES[0])]) }).same, false);
  // 다른 태그(link href · meta) 값이 바뀌면 다름
  assert.equal(same({ "a.html": asyncPage(NAMES) }, { "a.html": asyncPage(NAMES, '<link rel="stylesheet" href="/_next/static/chunks/b.css"/>') }).same, false);
  // src 가 아닌 속성이 바뀌면 다름 (async="" ↔ defer="")
  const deferred = `<script src="/_next/static/chunks/${NAMES[0]}.js" defer=""></script>`;
  assert.equal(same({ "a.html": mk([asyncTag(NAMES[0])]) }, { "a.html": mk([deferred]) }).same, false);
});

test("③ async script 가 head 와 body 에 나뉘어 있으면 위치 그대로 비교", () => {
  const a = `<html><head>${asyncTag(NAMES[0])}</head><body>${asyncTag(NAMES[1])}</body></html>`;
  const b = `<html><head>${asyncTag(NAMES[1])}</head><body>${asyncTag(NAMES[0])}</body></html>`;
  assert.equal(same({ "a.html": a }, { "a.html": b }).same, false);
});

test("① async script 순서 정규화는 .html 에만 — .txt · .js 안의 같은 글은 그대로", () => {
  const body = (names) => names.map(asyncTag).join("");
  assert.equal(same({ "a.txt": body(NAMES) }, { "a.txt": body([NAMES[1], NAMES[0], NAMES[2]]) }).same, false);
});

// ───────── 13단계: 게이트 경로(compareFromGit) 연결 · head 의 next-size-adjust 한 태그 ─────────
const NSA = '<meta name="next-size-adjust" content=""/>';
const THEME = '<meta name="theme-color" content="#FFFFFF"/>';
const TITLE = "<title>뉴질랜드 달러 NZD 환율 · Flapfx</title>";
const DESC = '<meta name="description" content="NZD 2026-12-02 기준"/>';
const headPage = (tags) => `<html><head>${tags.join("")}</head><body></body></html>`;

test("B) head 의 next-size-adjust meta 한 태그만 자리가 바뀌면 같음", () => {
  const a = headPage([THEME, NSA, TITLE, DESC]);
  const b = headPage([THEME, TITLE, DESC, NSA]);
  assert.equal(same({ "currencies/NZD.html": a }, { "currencies/NZD.html": b }).same, true);
  // RSC 조각이 없는 html 에서도 (실제 10 · 12단계 4개 파일은 RSC 행이 같고 head 순서만 달랐음)
  assert.equal(same({ "x.html": headPage([NSA, THEME]) }, { "x.html": headPage([THEME, NSA]) }).same, true);
  // 끄면(normalizeRsc 없이) 다름
  assert.equal(same({ "x.html": a }, { "x.html": b }, { maskPatterns: MASK_PATTERNS }).same, false);
});

test("B) next-size-adjust 가 없어지거나 늘거나 content 가 바뀌면 다름", () => {
  const a = headPage([THEME, NSA, TITLE]);
  assert.equal(same({ "x.html": a }, { "x.html": headPage([THEME, TITLE]) }).same, false);
  assert.equal(same({ "x.html": a }, { "x.html": headPage([THEME, NSA, NSA, TITLE]) }).same, false);
  assert.equal(same({ "x.html": a }, { "x.html": headPage([THEME, '<meta name="next-size-adjust" content="1"/>', TITLE]) }).same, false);
  assert.equal(same({ "x.html": a }, { "x.html": headPage([THEME, '<meta name="next-size-adjust" content=""/><meta name="x" content=""/>', TITLE]) }).same, false);
});

test("B) 다른 meta · title · link 의 순서가 바뀌면 다름 (좁게만 가림)", () => {
  const link = '<link rel="stylesheet" href="/_next/static/chunks/a.css"/>';
  assert.equal(same({ "x.html": headPage([THEME, TITLE, DESC]) }, { "x.html": headPage([THEME, DESC, TITLE]) }).same, false);
  assert.equal(same({ "x.html": headPage([TITLE, THEME]) }, { "x.html": headPage([THEME, TITLE]) }).same, false);
  assert.equal(same({ "x.html": headPage([link, THEME]) }, { "x.html": headPage([THEME, link]) }).same, false);
  // next-size-adjust 자리가 바뀌면서 다른 태그 순서도 바뀌면 다름
  assert.equal(same({ "x.html": headPage([THEME, NSA, TITLE, DESC]) }, { "x.html": headPage([THEME, DESC, TITLE, NSA]) }).same, false);
});

// ── A) compareFromGit: 작은 진짜 git 저장소 + 주입한 설치 · 빌드 함수 ──
//   기대 모양: compareFromGit(cwd, env, { install(dir) → boolean, build(dir) → boolean })
//   기본값은 지금처럼 npm ci · turbo build. 주입한 build 는 갈림점 worktree(<cwd>/.tmp/build-compare/base)와 cwd 에서 각각 불림.
function repo() {
  const dir = mkdtempSync(join(tmpdir(), "build-compare-repo-"));
  made.push(dir);
  const g = (...a) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...a], { cwd: dir, stdio: "pipe" });
  g("init", "-q", "-b", "main");
  writeFileSync(join(dir, "package-lock.json"), "{}");
  g("add", "."); g("commit", "-q", "-m", "base");
  g("checkout", "-q", "-b", "feat");
  writeFileSync(join(dir, "package-lock.json"), '{"a":1}');
  g("add", "."); g("commit", "-q", "-m", "feat");
  return dir;
}
const put = (dir, rel, text) => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), text); };
/** 갈림점이면 rowsA · 아니면 rows(head) 로 사이트를 쓰는 가짜 빌드 */
const fakeBuild = (headRows, { fail = false } = {}) => (dir) => {
  const isBase = dir.includes(join(".tmp", "build-compare", "base"));
  if (fail && !isBase) return false;
  put(dir, "apps/web/out/currencies/AED.txt", rsc(isBase ? rowsA : headRows));
  put(dir, "apps/web/out/index.html", "<html>홈</html>");
  put(dir, "apps/api/dist/index.js", "worker()");
  return true;
};
const env = { GITHUB_BASE_REF: "main" };

test("A) compareFromGit 이 정규화를 켠다: RSC 번호 · 순서만 다른 두 결과는 '같음' → e2e 건너뜀", () => {
  const dir = repo();
  const r = compareFromGit(dir, env, { install: () => true, build: fakeBuild(rowsB) });
  assert.equal(r.needed, false, r.reason);
  assert.match(r.reason, /e2e 건너뜀/);
  assert.ok(!r.reason.includes("\n"));
});

test("A) compareFromGit: 실제 값이 다르면 전체 · 이유에 사이트", () => {
  const dir = repo();
  const r = compareFromGit(dir, env, { install: () => true, build: fakeBuild(rowsB.map((l) => l.replace("360.7", "360.8"))) });
  assert.equal(r.needed, true);
  assert.match(r.reason, /e2e 전체/);
  assert.match(r.reason, /사이트/);
});

test("A) compareFromGit: 빌드나 설치가 실패하면 전체", () => {
  assert.equal(compareFromGit(repo(), env, { install: () => true, build: fakeBuild(rowsB, { fail: true }) }).needed, true);
  assert.equal(compareFromGit(repo(), env, { install: () => false, build: fakeBuild(rowsB) }).needed, true);
});

test("A) compareFromGit 이 끝나면 임시 worktree 를 남기지 않는다", () => {
  const dir = repo();
  compareFromGit(dir, env, { install: () => true, build: fakeBuild(rowsB) });
  assert.equal(existsSync(join(dir, ".tmp", "build-compare")), false);
  assert.ok(!execFileSync("git", ["worktree", "list"], { cwd: dir, encoding: "utf8" }).includes(join(".tmp", "build-compare")));
});
