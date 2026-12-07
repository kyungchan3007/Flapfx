// 작업 0222 — 사진 없음 (사용자 결정) · 실행은 빌드한 사이트를 읽음
// 모든 화면: /images/photos 요청 0 · 깨진 이미지 0 · 사진 구간(photo-header) 없음 · 가로 넘침 없음 · 콘솔 오류 없음
// /about: 사진 없는 머리 (흰 면 · 라벨 · 큰 제목) · 공유 미리보기는 1200×630 PNG
import { expect, test } from "@playwright/test";
import { forceDefaultHero } from "./default-hero";

test.beforeEach(async ({ page }) => {
  await forceDefaultHero(page);
});

const PATHS = ["/", "/flights", "/prices", "/currencies/USD", "/calc", "/about"]; // 어드민은 apps/admin/e2e/basics.spec.ts (작업 0312)

for (const path of PATHS) {
  test(`${path} — 사진 요청 0 · 깨진 이미지 0 · 사진 구간 없음 · 가로 넘침 없음`, async ({ page }) => {
    const photos: string[] = [];
    const errors: string[] = [];
    page.on("request", (r) => /\/images\/photos\//.test(r.url()) && photos.push(r.url()));
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    expect(photos, "사진 요청").toEqual([]);
    await expect(page.locator('[data-testid="photo-header"], img[src*="/images/photos/"], img[srcset*="/images/photos/"]')).toHaveCount(0);
    const broken = await page.evaluate(() => [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src));
    expect(broken, "깨진 이미지").toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test.describe("/about 사진 없는 머리", () => {

  test("머리 아래에 기준 카드가 바로 이어짐 — 머리 높이가 사진 구간 때처럼 크지 않음(화면 높이의 절반 이하)", async ({ page }) => {
    await page.goto("/about");
    const head = await page.getByTestId("about-head").boundingBox();
    const vh = page.viewportSize()?.height ?? 0;
    expect(head?.height ?? 9999).toBeLessThanOrEqual(vh * 0.5);
  });
});
