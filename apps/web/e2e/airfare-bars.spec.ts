// 작업 0493 — 홈 국제항공료 지수 막대: 값 글 · 이번 달 · 휴대폰 가로 막대 · 요금 판 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   시안: .tmp/mockup-0493-airfare-v2.png · v3.png · 요구: .agents/specs/0493-airfare-bars/prd.md 완료 기준
//   DOM 계약(builder) — 이름은 sdd 와 test 가 정함
//     넓은 화면 svg[data-testid=year-bars] 안
//       year-value   막대 위 값 글 12개(값 있는 달마다) data-month · 글 "122.4"(소수 한 자리)
//       year-bar     이번 달 막대에 data-now="true"(그 밖은 속성 없음 또는 "false") · 이번 달 막대 채움은 var(--hav-pin-cheap) 단색 또는 첫 정지점이 그 색인 그라데이션
//       year-now     "이번 달" 말풍선 하나 · year-tag(data-kind=high|low) 는 기존 그대로
//     휴대폰 가로 막대 ol[data-testid=year-hbars]  (넓은 화면 svg 와 둘 다 DOM 에 있고 컨테이너 폭 560 으로 하나만 보임)
//       year-hrow    li 12개 data-month · data-now · 안에: year-hmonth(달 글) · year-htrack(막대 칸) 안 year-hfill(채움 · 폭 % = 20 + 80 × 위치) · year-hvalue(값 글)
//       year-htag    꼬리표 data-kind=high|low|now · 글 "가장 비싼 달" · "가장 저렴한 달" · "이번 달" · 값 왼쪽 같은 줄
//     범례 year-legend-now  "이번 달(12월)"  ·  각주 p[data-testid=year-note]
//     요금 판 section[data-testid=fare-rank] (범례 아래 · 각주 위)
//       fare-rank-line 위 3px 선 · fare-rank-title "12월 출발 실제 항공료" · fare-rank-sub "인천국제공항 출발 · 왕복 최저가"(넓은 화면만 보임)
//       fare-rank-chip 넓은 화면 "MM.DD 기준" · 휴대폰 "인천 출발 왕복 최저가 · MM.DD 기준" (기준 날짜 없으면 칩 없음)
//       ol[data-testid=fare-rank-list] > li[data-testid=fare-rank-row][data-rank] 안: fare-rank-no · fare-rank-city · fare-rank-low(1위만 "최저") · fare-rank-track 안 fare-rank-bar(폭 %) · fare-rank-price(글 "26.8만 원" · data-final = 같은 글)
//       a[data-testid=fare-rank-link] "도시 N곳 요금 모두 보기 ›" → /flights
//   값은 빌드 때 받은 것 — 숫자는 고정하지 않고 모양 · 순서 · 관계만 · 이번 달 지수 · 달력 자료가 없으면 건너뜀(자료 조건)
import { type Locator, type Page, expect, test } from "@playwright/test";
import { tid } from "./chart-helpers";

const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 640;
const section = (page: Page) => tid(page, "year-section");
const open = async (page: Page, reduced = true) => {
  if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  test.skip((await section(page).count()) === 0, "지수 자료 없음");
  await section(page).scrollIntoViewIfNeeded();
};
const rect = async (loc: Locator) => {
  const b = await loc.boundingBox();
  if (!b) throw new Error("화면에 없음");
  return b;
};

test.describe("서버 첫 그림 · 자바스크립트 없음", () => {

  // 작업 0642: 휴대폰은 12달 구역을 접음(시트로 봄) — 첫 그림 높이 확인은 넓은 화면만
  test("하이드레이션 뒤 구역 높이 · 가로 막대 자리가 바뀌지 않음 (JS 끈 첫 그림 = 켠 뒤) @wide", async ({ page, browser }) => {
    const off = await browser.newContext({ javaScriptEnabled: false, viewport: page.viewportSize(), baseURL: "http://127.0.0.1:4399", userAgent: await page.evaluate(() => navigator.userAgent), isMobile: isPhone(page), hasTouch: isPhone(page), deviceScaleFactor: isPhone(page) ? 2.625 : 1 });
    const p0 = await off.newPage();
    await p0.goto("/");
    test.skip((await section(p0).count()) === 0, "지수 자료 없음");
    const first = { h: (await rect(section(p0))).height, hb: isPhone(page) ? (await rect(tid(p0, "year-hbars"))).height : null };
    await off.close();
    await open(page);
    await page.waitForTimeout(3500);
    const after = { h: (await rect(section(page))).height, hb: isPhone(page) ? (await rect(tid(page, "year-hbars"))).height : null };
    expect(Math.abs(after.h - first.h), "구역 높이").toBeLessThanOrEqual(2);
    if (first.hb !== null && after.hb !== null) expect(Math.abs(after.hb - first.hb), "가로 막대 높이").toBeLessThanOrEqual(1);
  });
});
