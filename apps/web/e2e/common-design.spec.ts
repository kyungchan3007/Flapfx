// 작업 0216 — 새 디자인 공통 검사: 파랑 메뉴 띠 · 로고 · 카운트업 · 들어오기 · 움직임 줄이기 · 자바스크립트 끄면 보임
//   견본: /design 의 "움직임" 구간 — data-testid="count-up"(data-final) · "slide-in" · "motion-sample-*"
import { type Page, expect, test } from "@playwright/test";
import { forceDefaultHero } from "./default-hero";

test.beforeEach(async ({ page }) => {
  await forceDefaultHero(page);
});

const sampleText = (page: Page) => page.getByTestId("motion-sample-count").getByTestId("count-up").innerText();

test.describe("카운트업 (작업 0216)", () => {
  test("움직임 줄이기 — 처음부터 최종 값 · 화면 읽기 글은 최종 값 @wide", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/design");
    const cu = page.getByTestId("motion-sample-count").getByTestId("count-up");
    await cu.scrollIntoViewIfNeeded();
    const final = await cu.getAttribute("data-final");
    expect(final).toBe("1,338.8원");
    for (let i = 0; i < 5; i++) {
      expect(await sampleText(page)).toBe(final);
      await page.waitForTimeout(60);
    }
    expect(await cu.evaluate((el) => el.textContent)).toBe(final); // 숫자 글이 겹치지 않음 (복사본 없음)
    expect(await cu.locator(".sr-only, [aria-hidden]").count()).toBe(0);
  });

  test("움직임 켜짐 — 화면에 들어오면 값이 바뀌며 올라가 끝나면 최종 값 (한 번만)", async ({ page }) => {
    await page.goto("/design");
    const cu = page.getByTestId("motion-sample-count").getByTestId("count-up");
    const final = (await cu.getAttribute("data-final"))!;
    await page.evaluate(() => {
      (window as unknown as { __seen: string[] }).__seen = [];
      const el = document.querySelector('[data-testid="motion-sample-count"] [data-testid="count-up"]') as HTMLElement;
      const tick = () => {
        const w = window as unknown as { __seen: string[] };
        if (w.__seen[w.__seen.length - 1] !== el.innerText) w.__seen.push(el.innerText);
        requestAnimationFrame(tick);
      };
      tick();
    });
    await cu.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1800);
    const seen = await page.evaluate(() => (window as unknown as { __seen: string[] }).__seen);
    expect(seen.length).toBeGreaterThan(3);
    expect(seen[seen.length - 1]).toBe(final);
    await expect(cu).toHaveText(final);
    expect(await cu.evaluate((el) => el.textContent)).toBe(final);
    // 다시 보여도 다시 돌지 않음
    await page.evaluate(() => window.scrollTo(0, 0));
    await cu.scrollIntoViewIfNeeded();
    const after = await page.evaluate(() => (window as unknown as { __seen: string[] }).__seen.length);
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => (window as unknown as { __seen: string[] }).__seen.length)).toBe(after);
  });
});

test.describe("들어오기 (작업 0216)", () => {
  const sample = (page: Page) => page.getByTestId("motion-sample-slide");
  const slide = (page: Page) => sample(page).getByTestId("slide-in");

  test("움직임 줄이기 — 처음부터 제자리 (진행 중인 움직임 없음)", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/design");
    await slide(page).scrollIntoViewIfNeeded();
    const home = (await sample(page).boundingBox())!;
    for (let i = 0; i < 5; i++) {
      const b = (await slide(page).boundingBox())!;
      expect(Math.abs(b.x - home.x)).toBeLessThanOrEqual(1);
      expect(await slide(page).evaluate((el) => el.getAnimations().length)).toBe(0);
      await page.waitForTimeout(60);
    }
  });

  test("움직임 켜짐 — 들어올 때 왼쪽에서 시작해 0.7초쯤 뒤 제자리(±1px) · 다시 들어와도 다시 움직이지 않음 @design", async ({ page }) => {
    await page.goto("/design");
    const home = (await sample(page).boundingBox())!;
    await slide(page).scrollIntoViewIfNeeded();
    await expect.poll(() => slide(page).evaluate((el) => el.getAnimations().length), { timeout: 3000 }).toBeGreaterThan(0);
    const mid = (await slide(page).boundingBox())!;
    expect(mid.x).toBeLessThan(home.x - 1);
    await page.waitForTimeout(1200);
    const end = (await slide(page).boundingBox())!;
    expect(Math.abs(end.x - home.x)).toBeLessThanOrEqual(1);
    expect(await slide(page).evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
    await page.evaluate(() => window.scrollTo(0, 0));
    await slide(page).scrollIntoViewIfNeeded();
    await page.waitForTimeout(100);
    expect(await slide(page).evaluate((el) => el.getAnimations().length)).toBe(0);
  });
});
