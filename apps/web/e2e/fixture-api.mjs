// 작업 0234 — 항공권 달력 e2e 용 고정 자료 API (SerpApi 를 부르지 않음 · R11)
//   /airfare/calendar 만 e2e/fixtures/airfare-calendar.json 을 내고, 나머지 경로는 운영 API 를 그대로 전달(읽기만) — 다른 구역은 지금처럼 빌드됨
//   쓰는 법(빌드는 한 번만): node e2e/fixture-api.mjs &  →  TRIPFX_API_URL=http://127.0.0.1:4398 AIRFARE_FIXTURE=1 npm run build  →  AIRFARE_FIXTURE=1 npx playwright test -c e2e/airfare.config.ts
import { readFileSync } from "node:fs";
import { createServer } from "node:http";

const PORT = Number(process.env.FIXTURE_API_PORT ?? 4398);
const UPSTREAM = process.env.FIXTURE_UPSTREAM ?? "https://tripfx-api.developfff.workers.dev";
const FAIL = new Set((process.env.FIXTURE_FAIL ?? "").split(",").filter(Boolean));
// 작업 0437: FIXTURE_CAL=16 이면 동남아 도시까지 든 자료(flights-chips.spec.ts · 나트랑은 받은 적 없는 도시로 뺌)
const CAL = readFileSync(new URL(`./fixtures/airfare-calendar${process.env.FIXTURE_CAL === "16" ? "-16" : ""}.json`, import.meta.url));

createServer(async (req, res) => {
  // 작업 0476: 부르는 쪽은 /v1 을 붙임 — 떼고 맞춰 보고(옛 경로도 받음) 운영 API 로는 /v1 로 넘김
  const url = (req.url ?? "/").replace(/^\/v1(?=\/|\?|$)/, "") || "/";
  const path = url.split("?")[0];
  if (req.method === "GET" && path === "/airfare/calendar") {
    res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
    res.end(CAL);
    return;
  }
  // 작업 0346 — 환율을 못 받는 빌드: FIXTURE_NO_FX=1 이면 /fx/* · /signal* 을 503 으로 (빈 상태 e2e · empty-states.spec.ts)
  if (process.env.FIXTURE_NO_FX === "1" && (path.startsWith("/fx/") || path === "/fx" || path.startsWith("/signal"))) { res.writeHead(503, { "content-type": "application/json" }); res.end(JSON.stringify({ error: "fixture: 환율 없음" })); return; }
  // 작업 0407 — 자료를 받지 못하는 빌드: FIXTURE_FAIL=fx,history,prices,travel,customs (쉼표 · 여러 묶음) · FIXTURE_FAIL_KIND=503(기본 · HTTP 오류) | shape(응답 모양 다름) | drop(연결 끊김) | empty(travel 만 · 빈 자료 = 아직 발표 전)
  //   묶음: fx = /fx/* · /signal* · history = /fx/<통화>/history · prices = /prices/levels · travel = /indicators/kosis-cpi:* · customs = /indicators/kcs-import:* · ecos-import-price:*
  //   화면에 "연결 실패" · "HTTP 503" · "응답 모양이 다름" 같은 기술 이유가 새지 않는지 보려고 세 가지 실패를 모두 만들 수 있게 함 (error-data-empty.spec.ts)
  const decoded = decodeURIComponent(url);
  const group = /^\/fx\/[^/?]+\/history/.test(decoded) ? "history" : /^\/(fx|signal)/.test(decoded) ? "fx" : decoded.startsWith("/prices/levels") ? "prices" : decoded.startsWith("/indicators/kosis-cpi:") ? "travel" : /^\/indicators\/(kcs-import:|ecos-import-price:)/.test(decoded) ? "customs" : null;
  if (group && FAIL.has(group)) {
    const kind = process.env.FIXTURE_FAIL_KIND ?? "503";
    if (kind === "drop") { req.socket.destroy(); return; }
    if (kind === "shape") { res.writeHead(200, { "content-type": "application/json" }); res.end(JSON.stringify({ unexpected: "shape" })); return; }
    if (kind === "empty" && group === "travel") { res.writeHead(200, { "content-type": "application/json" }); res.end(JSON.stringify({ series: decoded.split("/indicators/")[1].split("?")[0], points: [] })); return; }
    res.writeHead(503, { "content-type": "application/json" }); res.end(JSON.stringify({ error: "fixture: 자료 없음" })); return;
  }
  if (req.method !== "GET") { res.writeHead(405).end(); return; }
  try {
    const r = await fetch(`${UPSTREAM}/v1${url}`, { signal: AbortSignal.timeout(20_000) });
    res.writeHead(r.status, { "content-type": r.headers.get("content-type") ?? "application/json" });
    res.end(Buffer.from(await r.arrayBuffer()));
  } catch {
    res.writeHead(502).end();
  }
}).listen(PORT, "127.0.0.1", () => console.log(`고정 자료 API http://127.0.0.1:${PORT}`));
