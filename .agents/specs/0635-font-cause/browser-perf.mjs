// 작업 0635 (#919) — 브라우저별 값: 13페이지 × 3번 · 매번 새 프로필(캐시 없음) · 통신 제한 없음 · 하나씩 차례로
//   저장소 맨 위에서: node .agents/specs/0635-font-cause/browser-perf.mjs run <chrome|firefox> <결과 폴더> [페이지]
//                     node .agents/specs/0635-font-cause/browser-perf.mjs report <결과 폴더>
//   Chrome = 설치된 Chrome + playwright-core · Firefox = 설치된 Firefox + WebDriver BiDi (의존성 추가 없음)
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = "https://staging.flapfx.com";
const PAGES = ["/", "/currencies", "/currencies/USD", "/flights", "/prices", "/prices/JPN", "/prices/currency/JPY", "/budget", "/budget/100", "/calc", "/about", "/updates", "/design"];
const VIEWPORT = { width: 1350, height: 940 };
const SETTLE_MS = 5000; // load 뒤 기다리는 시간
const RUNS = 3;
const name = (p) => (p === "/" ? "home" : p.slice(1).replaceAll("/", "-"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 페이지가 시작하기 전에 넣는 수집기 — 브라우저가 지원하지 않는 항목은 null 로 남김
const COLLECT = `() => {
  performance.setResourceTimingBufferSize(3000);
  const types = PerformanceObserver.supportedEntryTypes;
  const has = (t) => types.includes(t);
  const data = { lcp: null, lcpElement: null, longTasks: has("longtask") ? 0 : null, shift: has("layout-shift") ? 0 : null, shifted: [] };
  const where = (n) => {
    if (!n) return null;
    const e = n.nodeType === 1 ? n : n.parentElement;
    if (!e) return null;
    const cls = typeof e.className === "string" ? e.className.trim().split(/\\s+/).filter(Boolean).slice(0, 2).join(".") : "";
    return e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (cls ? "." + cls : "");
  };
  const watch = (type, fn) => has(type) && new PerformanceObserver((l) => l.getEntries().forEach(fn)).observe({ type, buffered: true });
  watch("largest-contentful-paint", (e) => { data.lcp = e.startTime; data.lcpElement = where(e.element); });
  watch("longtask", () => { data.longTasks++; });
  watch("layout-shift", (e) => {
    if (e.hadRecentInput) return;
    data.shift += e.value;
    for (const s of e.sources || []) { const w = where(s.node); if (w && !data.shifted.includes(w)) data.shifted.push(w); }
  });
  window.__perf = data;
}`;

const READ = `JSON.stringify({
  ...window.__perf,
  url: location.href,
  fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? null,
  fonts: performance.getEntriesByType("resource").filter((r) => /\\.(woff2?|ttf|otf)($|\\?)/.test(r.name)).length,
  preloads: document.querySelectorAll('link[rel="preload"][as="font"]').length,
  ua: navigator.userAgent,
})`;

async function chrome(url) {
  const { chromium } = await import("playwright-core");
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({ viewport: VIEWPORT });
    await page.addInitScript(`(${COLLECT})()`);
    const res = await page.goto(url, { waitUntil: "load", timeout: 60_000 });
    if (res.status() !== 200) throw new Error(`상태 ${res.status()}`);
    await sleep(SETTLE_MS);
    return { ...JSON.parse(await page.evaluate(READ)), version: browser.version() };
  } finally {
    await browser.close();
  }
}

const connect = () =>
  new Promise((done, fail) => {
    const socket = new WebSocket("ws://127.0.0.1:9333/session");
    socket.onopen = () => done(socket);
    socket.onerror = () => fail(new Error("BiDi 연결 실패"));
  });

// 터미널에서 직접 띄우면 "Could not find profile folder" 로 끝나 macOS 의 open 으로 띄움 · 프로필은 OS 임시 폴더(회차마다 새로 만들고 지움)
async function firefox(url) {
  const profile = mkdtempSync(join(tmpdir(), "ff-perf-"));
  spawnSync("open", ["-n", "-g", "-a", "Firefox", "--args", "--headless", "--no-remote", "--remote-debugging-port", "9333", "-profile", profile]);
  const running = () => spawnSync("pgrep", ["-f", profile]).status === 0;
  let socket;
  try {
    for (let i = 0; i < 60 && !socket; i++) {
      socket = await connect().catch(() => sleep(500));
    }
    if (!socket) throw new Error("Firefox 가 켜지지 않음");
    const waiting = new Map();
    let id = 0;
    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      const pending = waiting.get(message.id);
      if (!pending) return;
      waiting.delete(message.id);
      if (message.type === "error") pending.fail(new Error(`${message.error}: ${message.message}`));
      else pending.done(message.result);
    };
    const send = (method, params) =>
      new Promise((done, fail) => {
        const key = ++id;
        const timer = setTimeout(() => fail(new Error(`${method} 응답 없음`)), 60_000);
        waiting.set(key, { done: (v) => (clearTimeout(timer), done(v)), fail: (e) => (clearTimeout(timer), fail(e)) });
        socket.send(JSON.stringify({ id: key, method, params }));
      });
    const session = await send("session.new", { capabilities: {} });
    const { context } = await send("browsingContext.create", { type: "tab" });
    await send("browsingContext.setViewport", { context, viewport: VIEWPORT });
    await send("script.addPreloadScript", { functionDeclaration: COLLECT });
    await send("browsingContext.navigate", { context, url, wait: "complete" });
    await sleep(SETTLE_MS);
    const answer = await send("script.evaluate", { expression: READ, target: { context }, awaitPromise: false });
    if (answer.type !== "success") throw new Error(`읽기 실패: ${answer.exceptionDetails?.text}`);
    return { ...JSON.parse(answer.result.value), version: session.capabilities.browserVersion };
  } finally {
    socket?.close();
    spawnSync("pkill", ["-f", profile]);
    for (let i = 0; i < 60 && running(); i++) await sleep(250);
    rmSync(profile, { recursive: true, force: true });
  }
}

async function run(browser, out, only) {
  const measure = { chrome, firefox }[browser];
  if (!measure) throw new Error(`없는 브라우저: ${browser}`);
  mkdirSync(out, { recursive: true });
  for (let round = 1; round <= (only ? 1 : RUNS); round++) {
    for (const path of only ? [only] : PAGES) {
      let result;
      // 실패하면 그 회차만 한 번 더
      for (let attempt = 1; attempt <= 2; attempt++) {
        const at = new Date().toISOString();
        try {
          const value = await measure(BASE + path);
          if (value.url !== BASE + path) throw new Error(`다른 주소 ${value.url}`);
          result = { browser, path, round, attempt, at, ...value };
          break;
        } catch (error) {
          result = { browser, path, round, attempt, at, error: String(error.message ?? error).slice(0, 200) };
        }
      }
      writeFileSync(join(out, `${browser}-${name(path)}-${round}.json`), JSON.stringify(result));
      console.log(browser, round, path, result.error ?? `fcp ${Math.round(result.fcp)} lcp ${Math.round(result.lcp)} long ${result.longTasks} shift ${result.shift} fonts ${result.fonts} preload ${result.preloads}`);
    }
  }
}

const median = (v) => (v.length === RUNS ? [...v].sort((a, b) => a - b)[1] : null);

function report(out) {
  for (const browser of ["chrome", "firefox"]) {
    let version = "없음";
    const rows = [];
    let first = null;
    let last = null;
    const failed = [];
    for (const path of PAGES) {
      const runs = [1, 2, 3].map((round) => {
        try {
          return JSON.parse(readFileSync(join(out, `${browser}-${name(path)}-${round}.json`), "utf8"));
        } catch {
          return { path, round, error: "파일 없음" };
        }
      });
      for (const r of runs) {
        if (r.error) failed.push(`${path} ${r.round}회차: ${r.error}`);
        else version = r.version;
        if (r.at && (!first || r.at < first)) first = r.at;
        if (r.at && (!last || r.at > last)) last = r.at;
      }
      const ok = runs.filter((r) => !r.error);
      const values = (key) => ok.map((r) => r[key]).filter((x) => typeof x === "number");
      const cell = (key, digits) => {
        const v = values(key);
        const m = median(v);
        return m === null ? "없음" : `${m.toFixed(digits)} (${Math.min(...v).toFixed(digits)}~${Math.max(...v).toFixed(digits)})`;
      };
      const shifted = [...new Set(ok.filter((r) => r.shift > 0.001).flatMap((r) => r.shifted))].slice(0, 4);
      const moved = ok.some((r) => r.shift === null) ? "없음" : shifted.length ? shifted.map((s) => `\`${s.replaceAll("|", "\\|")}\``).join("<br>") : "-";
      rows.push(`| \`${path}\` | ${cell("fcp", 0)} | ${cell("lcp", 0)} | ${cell("longTasks", 0)} | ${cell("shift", 3)} | ${moved} | ${cell("fonts", 0)} | ${cell("preloads", 0)} |`);
    }
    console.log(`\n### ${browser === "chrome" ? "Chrome" : "Firefox"} ${version}\n`);
    console.log("| 페이지 | FCP ms | LCP ms | 긴 작업 수 | 밀림 합 | 밀린 요소 (0.001 초과) | 받은 글꼴 | 미리 받기 링크 |\n| --- | --- | --- | --- | --- | --- | --- | --- |");
    console.log(rows.join("\n"));
    console.log(`\n- 실행 ${first} ~ ${last} · 실패 ${failed.length}회${failed.map((f) => `\n  - ${f}`).join("")}`);
  }
}

const [mode, a, b, c] = process.argv.slice(2);
if (mode === "run") await run(a, b, c);
else if (mode === "report") report(a);
else throw new Error("사용법: run <chrome|firefox> <결과 폴더> [페이지] | report <결과 폴더>");
