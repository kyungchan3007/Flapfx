// 작업 0271(패치) — 키보드 초점 고리를 지키는 기능 e2e (사용자가 정한 조건: 시안 43번 · 작업 0269)
//   키보드(Tab)로 옮겨 갔을 때 고리가 보여야 함: outline-style 이 none 이 아님 · 굵기 2px · 바깥 간격 2px(날짜 칸처럼 칸이 서로 붙은 곳 · 잘리는 곳은 안쪽 -4px)
//   색: 밝은 면 위에서는 파랑 #2438A8 · 어두운 면(파랑 #2438A8 · 남색 #16246E · 더 짙은 남색 · 선택돼 어두운 칩) #FFFFFF(투명도 없는 흰색)
//   0269 가 놓친 곳: 출발일 달력(도시 칩 · 앞뒤 단추 · 날짜 칸)은 층 밖 all:unset 이 공용 고리를 이겨 고리가 아예 없었음 → 공용 규칙을 층 밖 규칙이 이기는 곳이 다시 생기지 않게 대상 화면을 Tab 으로 끝까지 걸으며 모든 초점 요소를 검사
//   마우스 · 손가락으로 누를 때는 고리가 없어야 함(:focus-visible 아님)
//   제외: /geo · /log(대상 아님) · 보이지 않는 입력(라벨이 고리를 그림: [data-ring-host])
import { expect, test } from "@playwright/test";
import { forceDefaultHero } from "./default-hero";

test.beforeEach(async ({ page }) => {
  await forceDefaultHero(page);
});

test.describe("키보드 초점 고리 (작업 0269 → 0271)", () => {

  test("마우스로 누를 때는 고리가 없음 — 누른 단추 · 링크에 :focus-visible 고리가 안 그려짐", async ({ page }) => {
    await page.goto("/currencies/USD");
    await page.waitForLoadState("networkidle");
    const btn = page.locator('[data-testid="year-flow"] button[aria-pressed]').first();
    await btn.scrollIntoViewIfNeeded();
    await btn.click(); // 마우스 클릭(포인터)
    const r = await btn.evaluate((el) => ({ fv: el.matches(":focus-visible"), style: getComputedStyle(el).outlineStyle, width: parseFloat(getComputedStyle(el).outlineWidth) || 0 }));
    expect(r.fv, "마우스로 누르면 :focus-visible 이 아님").toBe(false);
    expect(r.style === "none" || r.width === 0, "그래서 고리가 없음").toBe(true);
  });
});
