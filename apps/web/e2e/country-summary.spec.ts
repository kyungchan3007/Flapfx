// 작업 0396 — 나라 물가 요약 칸(시안 B) · 환율 없음 안내를 방문자 말로 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   값은 운영 API 에서 빌드 때 받은 것 — 베트남(VNM)은 수출입은행이 동(VND)을 주지 않아 환율 없음 · 일본(JPY)은 있음
//   builder 가 다는 표시(data-testid) — shared/facts/facts-card.tsx 의 FactsCard id="country" (홈은 id="hero" 로 같은 부품 · 지금 testid 그대로)
//     country-facts           요약 칸(글래스) 루트 · 나라 페이지 머리 구역 왼쪽 설명 아래(900 이상 왼쪽 칸 · 899 이하 설명 아래 흐름)
//     country-facts-title     "{나라}" (예 "일본") · 옆에 "오늘 기준"
//     country-fact-rate / country-fact-tenk / country-fact-price   오늘 환율 · 1만원이면 · 물가 — 환율 없는 나라는 rate · tenk 칸이 아예 없음(빈 칸 · "-" 로 남기지 않음)
//     country-fact-bar(role=img) · country-fact-position   90일 막대 + "90일 중 …" — 환율 없는 나라는 둘 다 없음
//     country-facts-note      환율 없는 나라의 한 줄 "{나라} 환율은 아직 제공되지 않습니다" (환율이 있으면 없음)
//   예산 카드: [data-testid="budget"] · 환율 없는 나라의 안내 [data-testid="data-empty"] — 제목만 + 링크("그동안 볼 수 있는 것") · 이름표 · 이유 문단 없음
import { type Locator, type Page, expect, test } from "@playwright/test";
import { hydrated } from "./helpers";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const box = async (loc: Locator, name: string) => {
  const b = await loc.first().boundingBox();
  if (!b) throw new Error(`${name} 가 화면에 없음`);
  return b;
};
// 문서 기준 위치(스크롤과 무관) — 입력을 채우면 화면이 스크롤되어 뷰포트 기준 y 가 바뀜
const docBox = async (loc: Locator, name: string) => {
  const b = await box(loc, name);
  const sy = await loc.first().page().evaluate(() => window.scrollY);
  return { ...b, y: b.y + sy };
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("flapfx:intro-off", "1"));
});

// 높이 · 위치: 입력 · 나라 바꿈 · 로딩으로 머리 구역 높이와 아래 구역 위치가 움직이지 않음 (R4 · no-layout-shift)
test.describe("높이 · 위치 고정", () => {

  test("베트남 — 입력 전후 요약 칸 · 아래 구역 위치 같음 · 하이드레이션 전후도 같음", async ({ page }) => {
    await page.goto("/prices/VNM");
    const nextEarly = (await docBox(tid(page, "next-card"), "next-card")).y;
    const factsEarly = await docBox(tid(page, "country-facts"), "facts");
    await hydrated(tid(page, "budget"));
    await page.getByLabel("한국에서 하루 쓰는 돈 (원)").fill("300,000");
    await page.getByLabel("일수").fill("9");
    await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
    expect(Math.abs((await docBox(tid(page, "next-card"), "next-card")).y - nextEarly), "아래 구역 위치").toBeLessThanOrEqual(1);
    const f = await docBox(tid(page, "country-facts"), "facts");
    expect(Math.abs(f.y - factsEarly.y)).toBeLessThanOrEqual(1);
    expect(Math.abs(f.height - factsEarly.height)).toBeLessThanOrEqual(1);
  });
});
