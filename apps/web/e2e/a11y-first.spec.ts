// 작업 0432 (#551 접근성 1차) — 자동 점검(axe) 위반 수정 확인 · 테스트 먼저
//   링크 이름: 홈 통화 줄 링크가 카드가 접힌(알약 · data-state="pill") 동안에도 접근 이름을 가짐 (끝 상태 값으로 aria-label · 낭독기에 이름 없는 링크가 없어야 함)
//   구역: 통화 페이지 국기 칩 줄(data-testid="currency-jump")이 navigation "통화 고르기" 안 · 검색은 그 앞에 붙는 칸(작업 0494: 메뉴 띠 아래 고정 · 틀 맨 위) 으로 나옴
//   대비(--hav-pass-muted · --hav-pass-mine)는 packages/ui/src/lib/color/contrast.test.ts · 물가 노선 투명도는 보이는 값이라 새 테스트 없음(#348 ①)
import { type Page, expect, test } from "@playwright/test";
import { forceDefaultHero } from "./default-hero";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);

test.describe("홈 통화 줄 링크 이름 (작업 0432)", () => {
  test.beforeEach(async ({ page }) => {
    await forceDefaultHero(page);
  });

  test("펼친(final) 뒤에도 같은 이름 — 낭독기가 보는 끝 상태 값으로 고정 @wide", async ({ page }) => {
    await page.goto("/");
    const list = tid(page, "dest-list");
    await expect(list).toHaveAttribute("data-state", "pill");
    const links = list.locator("a");
    const n = await links.count();
    test.skip(n === 0, "줄이 없는 환경(빌드 시점 값 없음)");
    const pillNames = await links.evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")));
    await list.scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 400);
    await expect(list).toHaveAttribute("data-state", "final", { timeout: 8000 });
    const finalNames = await links.evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")));
    expect(finalNames).toEqual(pillNames);
    expect(finalNames.every((s) => (s ?? "").trim().length > 0)).toBe(true);
  });
});
