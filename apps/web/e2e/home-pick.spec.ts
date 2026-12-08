// 작업 0393 — 기본 hero 고른 곳: 탑승권 모션 · 숫자 칸 · 제안 목록 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   builder 가 다는 표시(data-testid): hero-facts(숫자 칸) 안 hero-facts-title · hero-fact-rate · hero-fact-tenk · hero-fact-price · hero-fact-bar(role=img) · hero-fact-position · hero-fact-link · hero-facts-mine(고른 뒤에만)
//     제안 목록 줄 오른쪽 hero-suggest-code(공항 코드) · 탑승권 hero-pass(data-s · data-city) 의 라벨 .hp-lbl[data-mine=true] · 링크 hero-pass-go
//   값은 홈이 받는 환율 · 신호 · 물가에서만 — 값이 없는 칸은 글이 정확히 "-" (인도는 통화가 없어 전부 "-")
import { type Page, expect, test } from "@playwright/test";
import { forceDefaultHero } from "./default-hero";
import { typeHero, waitHeroHydrated } from "./hero-search";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const front = (page: Page) => page.locator('[data-testid="hero-pass"][data-s="0"]');
const frontCity = async (page: Page) => (await front(page).getAttribute("data-city")) ?? "";

test.beforeEach(async ({ page }) => {
  await forceDefaultHero(page);
  await page.addInitScript(() => {
    localStorage.setItem("flapfx:intro-off", "1");
    // 탑승권이 사라지기 시작한 때(data-s 가 out 으로 바뀐 때)를 도시와 함께 기록 — 한 번 고르는데 여러 번 기록되면 "반복"
    (window as unknown as { __outs: string[] }).__outs = [];
    (window as unknown as { __snaps: Record<string, string>[] }).__snaps = [];
    new MutationObserver((ms) => {
      for (const m of ms) {
        const el = m.target as HTMLElement;
        if (el.getAttribute("data-s") === "out") (window as unknown as { __outs: string[] }).__outs.push(el.getAttribute("data-city") ?? "");
      }
      // 바뀔 때마다 모든 장의 자리를 기록 — 넘김 중 어느 장이 어느 자리인지 나중에 확인
      const snap: Record<string, string> = {};
      for (const e of Array.from(document.querySelectorAll('[data-testid="hero-pass"]'))) snap[e.getAttribute("data-city") ?? ""] = e.getAttribute("data-s") ?? "";
      (window as unknown as { __snaps: Record<string, string>[] }).__snaps.push(snap);
    }).observe(document, { attributes: true, subtree: true, attributeFilter: ["data-s"] });
  });
});

const settle = async (page: Page) => {
  await waitHeroHydrated(page); // 작업 0394: 하이드레이션 전 클릭 · 입력은 사라짐(느린 CI)
  await expect(front(page)).toHaveCount(1);
  await expect.poll(() => page.locator('[data-testid="hero-pass"][data-s="out"]').count(), { timeout: 5000 }).toBe(0);
};

test.describe("검색으로 고르기 — 네 도시 밖 (작업 0393 R1 · R3)", () => {

  test("제안 줄 클릭 · 보기 단추 · Enter 가 같은 결과 — 방콕을 입력해 세 가지로 고름 @wide @critical", async ({ page }) => {
    await page.goto("/");
    await settle(page);
    const done = async () => {
      await expect.poll(() => frontCity(page), { timeout: 4000 }).toBe("방콕");
      await expect(tid(page, "hero-facts-title")).toHaveText("태국 방콕");
      await settle(page);
    };
    await typeHero(page, "방콕", page.getByRole("option", { name: /방콕/ }));
    await page.getByRole("option", { name: /방콕/ }).first().click();
    await done();
    await tid(page, "hero-search").fill("다낭");
    await tid(page, "hero-go").click();
    await expect.poll(() => frontCity(page), { timeout: 4000 }).toBe("다낭");
    await settle(page);
    await tid(page, "hero-search").fill("방콕");
    await tid(page, "hero-search").press("Enter");
    await done();
  });
});
