// 작업 0230 — 여행 물가 '스크롤 물가 노선' 계산 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   기준: .tmp/lead-motion-1119/06-prices-3.png · 참고 구현 .tmp/motion-pages/m-prices.js (정거장 S · 스크롤 → 위치 frame() · 카드 문구)
//
// builder 가 만들 것 — apps/web/src/features/prices/route/price-route-view.ts
//   export type RouteBand = "cheap" | "mid" | "exp" | "base"
//   export type RouteStop = { country: string; name: string; value: number; band: RouteBand; side: "up" | "down" | "kr"; index: number }
//   export function routeStops(bands: { rows: { country: string; name: string; relative: number }[] }[], perBand = 2): RouteStop[]
//     // 정거장 = 지금 자의 핀(lib/ruler.ts rulerPins: 구간마다 맨 위 perBand 나라 · value = round(relative × 100) · 값 오름차순 · 핀 옆은 위(up) · 아래(down) 번갈아) + 한국(country "KR" · name "한국" · value 100 · band "base" · side "kr")
//     // 한국은 값이 100 보다 작은 정거장들 뒤 · 100 이상인 정거장들 앞 · 나머지 순서는 핀 순서 그대로(값이 같으면 위 → 아래) · index = 순서(0부터)
//     // band: 한국 "base" · 그 밖은 한국 대비(value/100) 가 BAND_EDGE 안: 0.9 미만 "cheap" · 1.1 초과 "exp" · 사이(0.9 · 1.1 포함) "mid" · 나라가 하나도 없으면 [] (한국만 있는 노선을 만들지 않음 · 지어내지 않음)
//   export function routeCardText(stop: { value: number; band: RouteBand }, index: number, n: number): { meta: string; pct: string; budget: string; tiles: string[] }
//     // meta `정거장 ${index+1} / ${n} · ${띠 이름}` 띠 이름: cheap "한국보다 싼 곳" · mid "비슷한 곳" · base "기준" · exp "한국보다 비싼 곳"
//     // pct: 100 → "기준" · 100 보다 작으면 `${100−v}% 저렴합니다` · 크면 `${v−100}% 비쌉니다`
//     // budget: 한국에서 하루 100,000원 쓰는 만큼 · 물가 비율로 계산 = `약 ${(v × 1000).toLocaleString("ko-KR")}원` (천 원 단위로 반올림)
//     // tiles: 글자판 — 자릿수만큼만 칸(작업 0285: 앞 빈 칸 없음): 37 → ["3", "7"] · 100 → ["1", "0", "0"]
//     // meta: 정거장 번호 없이 띠 이름만(작업 0285): "한국보다 싼 곳" · "비슷한 곳" · "기준" · "한국보다 비싼 곳"
import { describe, expect, it } from "vitest";
import { chipClass, colorOf, pinClass, railOf, routeCardText, routeStops } from "./price-route-view";

const row = (country: string, name: string, relative: number) => ({ country, name, relative });
// 시안과 같은 값: 인도 37 · 베트남 46 · 헝가리 94 · 멕시코 95 · (한국 100) · 스페인 111 · 아랍에미리트 111
const BANDS = [
  { rows: [row("IN", "인도", 0.37), row("VN", "베트남", 0.46), row("ID", "인도네시아", 0.5)] },
  { rows: [row("HU", "헝가리", 0.94), row("MX", "멕시코", 0.95)] },
  { rows: [row("ES", "스페인", 1.11), row("AE", "아랍에미리트", 1.11), row("CH", "스위스", 1.6)] },
];

describe("routeStops — 핀 + 한국", () => {
  const s = routeStops(BANDS);
  it("구간마다 맨 위 두 나라 + 한국 = 7 · 값 순서 · 한국은 95 뒤 111 앞", () => {
    expect(s.map((x) => x.country)).toEqual(["IN", "VN", "HU", "MX", "KR", "ES", "AE"]);
    expect(s.map((x) => x.value)).toEqual([37, 46, 94, 95, 100, 111, 111]);
    expect(s.map((x) => x.index)).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });
  it("한국 정거장", () => {
    expect(s[4]).toMatchObject({ country: "KR", name: "한국", value: 100, band: "base", side: "kr" });
  });
  it("띠 — 90 미만 싼 곳 · 90~110 비슷한 곳 · 110 초과 비싼 곳", () => {
    expect(s.map((x) => x.band)).toEqual(["cheap", "cheap", "mid", "mid", "base", "exp", "exp"]);
  });
  it("핀 옆은 위 · 아래 번갈아(한국 제외) — 시안과 같음", () => {
    expect(s.filter((x) => x.side !== "kr").map((x) => x.side)).toEqual(["up", "down", "up", "down", "up", "down"]);
  });
  it("값 90 · 110 은 비슷한 곳(경계 안) · 91 · 109 도", () => {
    const e = routeStops([{ rows: [row("A", "가", 0.9), row("B", "나", 1.1)] }]);
    expect(e.filter((x) => x.country !== "KR").map((x) => x.band)).toEqual(["mid", "mid"]);
  });
  it("값이 100 인 나라는 한국 뒤에 · 나라가 없으면 []", () => {
    const e = routeStops([{ rows: [row("A", "가", 0.6), row("B", "나", 1.0)] }]);
    expect(e.map((x) => x.country)).toEqual(["A", "KR", "B"]);
    expect(routeStops([])).toEqual([]);
    expect(routeStops([{ rows: [] }])).toEqual([]);
  });
  it("perBand 로 구간마다 뽑는 수를 바꿈", () => {
    expect(routeStops(BANDS, 1).map((x) => x.country)).toEqual(["IN", "HU", "KR", "ES"]);
    expect(routeStops(BANDS, 3).length).toBe(9 + 1 - 1 + 0); // 3+2+3 = 8 나라 + 한국
  });
});

// 작업 0266 — 스크롤 진행으로 정거장을 바꾸던 계산(routeFrame · ROUTE_STEP_VH · 정거장 사이 스크롤 길이)은 사용자 결정(시안 40번의 고정을 푼 모습)으로 걷어 냄:
//   나라 단추로 정거장을 고르므로 스크롤 진행 → 위치 변환이 없음 · builder 가 쓰는 곳이 없어진 함수(routeFrame · ROUTE_STEP_VH)를 지워도 이 파일은 깨지지 않음
//   routeValue · routeHop · routeActive · isMoving 은 화면 · 훅이 안 써서 테스트에서도 뺌(작업 0266 · builder 가 lib 에서 지움)

describe("routeCardText — 카드 글", () => {
  it("싼 곳(인도 37 · 7개 중 1번째)", () => {
    expect(routeCardText({ value: 37, band: "cheap" }, 0, 7)).toEqual({ meta: "한국보다 싼 곳", pct: "63% 저렴합니다", budget: "약 37,000원", tiles: ["3", "7"] });
  });
  it("한국 100 = 기준", () => {
    expect(routeCardText({ value: 100, band: "base" }, 4, 7)).toEqual({ meta: "기준", pct: "기준", budget: "약 100,000원", tiles: ["1", "0", "0"] });
  });
  it("비싼 곳 · 비슷한 곳", () => {
    expect(routeCardText({ value: 111, band: "exp" }, 5, 7)).toEqual({ meta: "한국보다 비싼 곳", pct: "11% 비쌉니다", budget: "약 111,000원", tiles: ["1", "1", "1"] });
    expect(routeCardText({ value: 94, band: "mid" }, 2, 7)).toMatchObject({ meta: "비슷한 곳", pct: "6% 저렴합니다", budget: "약 94,000원" });
  });
});

// 작업 0585 (#828-2) — price-route.tsx · price-route-list.tsx 의 className · 색 · 문구 판단을 view 함수로 (테스트 먼저 · 기대값은 지금 화면에 적힌 클래스 그대로)
const has = (cls: string, want: string) => {
  const list = cls.split(/\s+/);
  for (const c of want.split(" ")) expect(list, `${c} ⊂ ${cls}`).toContain(c);
};
const hasNot = (cls: string, no: string) => {
  const list = cls.split(/\s+/);
  for (const c of no.split(" ")) expect(list, `${c} ⊄ ${cls}`).not.toContain(c);
};

describe("chipClass(정거장, 지금 번호) — 정거장 칩의 지금 · 지난 · 앞 · 내 여행지", () => {
  const chip = (index: number, mine = false) => chipClass({ index, mine }, 2);
  it("지금 — 남색 채움 · 진한 테두리 · 어두운 면 초점 고리", () => {
    has(chip(2), "border border-fg bg-fg font-bold text-card [--hav-ring:var(--hav-ring-on-dark)]");
    hasNot(chip(2), "text-fg-2 border-fg/40");
  });
  it("지난 — 옅은 테두리 · 진한 글", () => {
    has(chip(1), "border border-fg/40 text-fg hover:bg-surface-2");
    hasNot(chip(1), "bg-fg text-fg-2");
  });
  it("앞 — 선 테두리 · 흐린 글", () => {
    has(chip(3), "border border-line hover:border-cheap text-fg-2 hover:bg-surface-2");
    hasNot(chip(3), "bg-fg text-fg");
  });
  it("내 여행지는 상태와 상관없이 노란 2px 테두리", () => {
    for (const i of [1, 2, 3]) {
      has(chip(i, true), "border-2 border-sun");
      hasNot(chip(i, true), "border-fg border-fg/40 border-line");
    }
    has(chip(2, true), "bg-fg text-card");
  });
});

describe("pinClass({ side, on, past }) — 국기 핀의 자리와 상태", () => {
  const UP = "bottom-[calc(var(--rh)-var(--tt)+2px+var(--tier)*7rem)]";
  const DOWN = "top-[calc(var(--tt)+24px+var(--tier)*7rem)]";
  const pin = (side: "up" | "down", index: number, active: number) => pinClass({ side, on: index === active, past: index < active });
  it("위 · 아래 자리", () => {
    has(pin("up", 1, 2), UP);
    hasNot(pin("up", 1, 2), DOWN);
    has(pin("down", 1, 2), DOWN);
    hasNot(pin("down", 1, 2), UP);
  });
  it("켜짐 — 위 핀은 위로 · 아래 핀은 아래로 살짝 · 커지고 또렷", () => {
    has(pin("up", 2, 2), "-translate-y-1.5 scale-[1.12] opacity-100");
    has(pin("down", 2, 2), "translate-y-1.5 scale-[1.12] opacity-100");
    hasNot(pin("down", 2, 2), "-translate-y-1.5");
  });
  it("지남은 90% · 앞은 80% · 움직이지 않음", () => {
    has(pin("up", 1, 2), "opacity-90");
    has(pin("down", 3, 2), "opacity-80");
    for (const c of [pin("up", 1, 2), pin("down", 3, 2)]) hasNot(c, "scale-[1.12] opacity-100");
  });
});

describe("값 색", () => {
  it("colorOf — 100 은 남색 · 낮으면 파랑 · 높으면 빨강", () => {
    expect([colorOf(37), colorOf(100), colorOf(111)]).toEqual(["var(--hav-pin-cheap)", "var(--hav-pin-ink)", "var(--hav-pin-expensive)"]);
  });
  it("railOf — 100 미만만 파랑 · 100 부터 빨강", () => {
    expect([railOf(99), railOf(100), railOf(111)]).toEqual(["var(--hav-pin-cheap)", "var(--hav-pin-expensive)", "var(--hav-pin-expensive)"]);
  });
});
