// 작업 0197 — 사이트 이름 표기 Flapfx (테스트 먼저 · 실행은 빌드한 사이트를 읽음) · 탭 제목 · 홈 제목 · 메뉴 로고 · 404 · 인트로 말풍선
//   로고 워드마크는 소문자 flapfx 그대로 · 한글 "플랩" 은 화면 어디에도 없음 (글자판 이름 "스플릿 플랩" 은 화면에 쓰지 않음)
import { expect, test } from "@playwright/test";

test.describe("탭 제목 · 화면 글", () => {
  test("404 — 탭 제목 '없는 페이지 · Flapfx' @wide", async ({ page }) => {
    const res = await page.goto("/no-such-page-0197");
    expect(res?.status()).toBe(404);
    await expect(page).toHaveTitle("없는 페이지 · Flapfx");
  });
});

test.describe("인트로 말풍선 · 접근 이름 (인트로를 켠 채)", () => {
  test.skip(({ isMobile }) => isMobile, "인트로는 폭 700 초과에서만");
  test.use({ storageState: { cookies: [], origins: [] }, viewport: { width: 1440, height: 900 } });

  test("말풍선 '안녕하세요, Flapfx입니다!' · 덮개 접근 이름 'Flapfx 공항 인트로'", async ({ page }) => {
    await page.goto("/");
    const intro = page.getByTestId("intro");
    await expect(intro).toBeVisible({ timeout: 20_000 });
    await expect(intro).toHaveAttribute("aria-label", "Flapfx 공항 인트로");
    await expect(intro).toContainText("안녕하세요, Flapfx입니다!", { timeout: 30_000 });
    expect(await intro.innerText()).not.toContain("플랩");
  });
});
