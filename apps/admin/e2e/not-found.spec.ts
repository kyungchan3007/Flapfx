// 작업 0407 — 6번 어드민 없는 주소: 한국어 404 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   작업 문서: .agents/specs/0407-error-screens/ (6번) — 1번과 같은 안내판 · 제목 · 설명 · 링크는 "어드민 처음으로 ›" 하나 · noindex
//   DOM 계약: 안내판 [data-testid="error-board"](aria-hidden="true") 칸 [data-testid="error-board-cell"] "4" "0" "4" · h1 "찾는 페이지가 없습니다" · 설명 문단 · 링크 하나 href="/"
//   정적 서버(e2e/serve.mjs)는 없는 주소에 404.html 을 404 상태로 냄 — 어드민 Worker 의 보호 경로는 이 화면과 상관없음
import { type Page, expect, test } from "@playwright/test";

const MISSING = ["/no-such-page", "/log/old", "/geo/x/y", "/zzz"];
const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const flat = (s: string) => s.replace(/\s+/g, " ").trim();

test.describe("어드민 없는 주소 — 한국어 404 (작업 0407)", () => {
  for (const path of MISSING) {
    test(`${path} — 404 상태 · 안내판 4 0 4(aria-hidden) · 한국어 제목 · 설명 @wide`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status(), "상태 번호").toBe(404);
      await expect(tid(page, "error-board")).toHaveCount(1);
      await expect(tid(page, "error-board")).toHaveAttribute("aria-hidden", "true");
      expect(await tid(page, "error-board-cell").allInnerTexts()).toEqual(["4", "0", "4"]);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      expect(flat(await page.getByRole("heading", { level: 1 }).innerText())).toBe("찾는 페이지가 없습니다");
      await expect(page.locator("body")).toContainText("주소가 바뀌었거나 잘못 입력되었을 수 있습니다.");
      await expect(page.locator("html")).toHaveAttribute("lang", "ko");
    });
  }

  test("영어 기본 화면 없음 · noindex @wide", async ({ page }) => {
    await page.goto("/no-such-page");
    await expect(page.getByText(/This page could not be found|404: |could not be found/i)).toHaveCount(0);
    const robots = await page.locator('meta[name="robots"]').evaluateAll((ms) => ms.map((m) => m.getAttribute("content") ?? ""));
    expect(robots.length > 0 && robots.every((c) => /noindex/.test(c)), "robots 표시가 모두 noindex").toBe(true);
  });

  test("링크는 '어드민 처음으로 ›' 하나 — 주소 / · 누르면 어드민 첫 화면 @wide", async ({ page }) => {
    await page.goto("/no-such-page");
    const links = page.locator("main").getByRole("link");
    await expect(links).toHaveCount(1);
    expect(flat(await links.first().innerText())).toBe("어드민 처음으로 ›");
    await expect(links.first()).toHaveAttribute("href", "/");
    await links.first().click();
    await expect(page).not.toHaveURL(/no-such-page/);
  });

  test("안내판은 읽는 도구에서 숨고(제목이 뜻을 전함) 본문 글에 4 0 4 가 따로 없음 @wide", async ({ page }) => {
    await page.goto("/no-such-page");
    expect(await page.locator("main :is(h1, p, a)").allInnerTexts().then((t) => t.join(" "))).not.toMatch(/\b404\b|4\s0\s4/);
  });

  test("움직임 줄이기 — 넘어가는 애니메이션 없이 최종 글자 @wide", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/no-such-page");
    const n = await tid(page, "error-board-cell").evaluateAll((cells) => cells.flatMap((c) => c.getAnimations({ subtree: true })).filter((a) => a.playState === "running").length);
    expect(n).toBe(0);
    expect(await tid(page, "error-board-cell").allInnerTexts()).toEqual(["4", "0", "4"]);
  });

  for (const w of [270, 390, 1280]) { // 최소 폭 270 (작업 0506)
    test(`폭 ${w}px — 가로 넘침 0 · 안내판이 제목 위 · 링크가 화면 안`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 800 });
      await page.goto("/no-such-page");
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      const r = await page.evaluate(() => {
        const b = (e: Element | null) => e?.getBoundingClientRect();
        const board = b(document.querySelector('[data-testid="error-board"]'));
        const h1 = b(document.querySelector("h1"));
        const a = b(document.querySelector("main a"));
        return { board: board && { bottom: board.bottom, left: board.left, right: board.right }, h1: h1 && { top: h1.top, bottom: h1.bottom }, a: a && { top: a.top, right: a.right }, vw: document.documentElement.clientWidth };
      });
      expect(r.board!.bottom).toBeLessThanOrEqual(r.h1!.top + 0.5);
      expect(r.board!.left).toBeGreaterThanOrEqual(0);
      expect(r.board!.right).toBeLessThanOrEqual(r.vw + 0.5);
      expect(r.a!.top).toBeGreaterThanOrEqual(r.h1!.bottom - 0.5);
      expect(r.a!.right).toBeLessThanOrEqual(r.vw + 0.5);
    });
  }
});
