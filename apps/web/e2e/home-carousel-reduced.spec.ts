// 작업 0457 — 패치(버그): 움직임 줄이기로 홈을 열면 서버 그림과 브라우저 첫 그림이 달라 React #418 (테스트 먼저 · 구현 전에는 콘솔 오류 검사가 FAIL 이 정상)
//   콘솔 오류 0 · 붙은 뒤 자동 넘김 꺼짐 · 단추 이름이 실제 상태와 같음 · 값이 바뀌어도 hero 높이 · 아래 요소 위치 그대로 · 움직임 켜짐은 그대로
import { type Page, expect, test } from "@playwright/test";
import { hydrated } from "./helpers";

const IN = "2026-12-10T12:00:00+09:00";
const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const hero = (page: Page) => tid(page, "hero-carousel");

async function open(page: Page, motion: "reduce" | "no-preference") {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message.slice(0, 200)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 200)));
  await page.emulateMedia({ reducedMotion: motion });
  await page.clock.install({ time: new Date(IN) });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await hydrated(tid(page, "hero-play"));
  return errors;
}

/** hero 높이 · hero 바로 아래 요소의 문서 위치 */
const layout = (page: Page) =>
  hero(page).evaluate((el) => {
    const next = el.nextElementSibling ?? el.parentElement?.nextElementSibling;
    return { heroH: Math.round(el.getBoundingClientRect().height), nextTop: next ? Math.round(next.getBoundingClientRect().top + window.scrollY) : null };
  });

test.describe("움직임 줄이기로 홈 열기", () => {
  test("콘솔 오류 0 (React #418 없음) @wide", async ({ page }) => {
    const errors = await open(page, "reduce");
    await page.clock.runFor(1000);
    expect(errors).toEqual([]);
  });

  test("자동 넘김 꺼짐 · 단추 이름 '자동 넘김 재생' · 노란 줄 없음 · 8초 뒤에도 같은 장 · 누르면 켜짐 @wide", async ({ page }) => {
    await open(page, "reduce");
    const play = tid(page, "hero-play");
    await expect(hero(page)).toHaveAttribute("data-auto", "off");
    await expect(play).toHaveAccessibleName("자동 넘김 재생");
    await expect(tid(page, "hero-progress")).toHaveCount(0);
    await page.clock.runFor(8000);
    await expect(page.locator('[data-testid="hero-slide"][data-active="true"]')).toHaveAttribute("data-slide", "card");
    await play.click();
    await expect(hero(page)).toHaveAttribute("data-auto", "on");
    await expect(play).toHaveAccessibleName("자동 넘김 멈춤");
  });

  test("붙기 전과 붙은 뒤 hero 높이 · 아래 요소 위치가 같음", async ({ page }) => {
    let release = () => {};
    const gate = new Promise<void>((r) => (release = r));
    await page.route("**/_next/**/*.js", async (route) => {
      await gate;
      await route.continue();
    });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.clock.install({ time: new Date(IN) });
    await page.goto("/", { waitUntil: "commit" });
    await expect(hero(page)).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const before = await layout(page);
    expect(before.nextTop).not.toBeNull();
    release();
    await page.waitForLoadState("networkidle");
    await hydrated(tid(page, "hero-play"));
    await expect(hero(page)).toHaveAttribute("data-auto", "off");
    await page.evaluate(() => document.fonts.ready);
    expect(await layout(page)).toEqual(before);
  });
});

test("움직임 켜짐 — 콘솔 오류 0 · 자동 넘김 켜짐 · 단추 이름 '자동 넘김 멈춤' · 노란 줄 하나 @wide", async ({ page }) => {
  const errors = await open(page, "no-preference");
  await expect(hero(page)).toHaveAttribute("data-auto", "on");
  await expect(tid(page, "hero-play")).toHaveAccessibleName("자동 넘김 멈춤");
  await expect(tid(page, "hero-progress")).toHaveCount(1);
  expect(errors).toEqual([]);
});
