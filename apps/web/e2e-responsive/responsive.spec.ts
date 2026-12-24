// 반응형 — 세 엔진(크롬 · 파이어폭스 · 사파리) × 네 너비로 운영 사이트를 열어 봄 (작업 0110)
//   2026-10-30 320px 에서 위 메뉴 뒤 둘이 잘려 안 보였는데 넓은 화면 e2e 로는 못 잡았음 (작업 0109)
//   운영 사이트를 열기만 함 — 빌드하지 않아 D1 을 읽지 않음
import { expect, test } from "@playwright/test";
import { forceDefaultHero } from "../e2e/default-hero";
import { navLinks } from "../src/shared/nav/nav-links";

test.beforeEach(async ({ page }) => {
  await forceDefaultHero(page);
});

const PAGES = ["/", "/currencies", "/currencies/USD", "/prices", "/flights", "/calc", "/about"]; // 어드민 화면은 apps/admin (작업 0312)
const WIDTHS = [270, 375, 768, 1280]; // 최소 폭 270 (작업 0506)
// 메뉴는 운영 메뉴 정의(shared/nav/nav-links.ts)에서 가져옴 — 지금 5개: 여행 타이밍 · 오늘 환율 · 통화 · 여행 물가 · 직구 계산 (작업실 · GEO 측정은 어드민으로 이전 · 작업 0429)
const MENU = navLinks("home").map((link) => link.label);
// 모바일(639px 이하)은 햄버거 없이 아래 탭 바 다섯 칸으로 이동 (작업 0641) · 데스크톱은 위 메뉴가 한 줄로 바로 보임
const MOBILE_MAX = 639;
const TABS = ["홈", "환율", "여행", "물가", "직구"];

for (const width of WIDTHS) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: 800 } });
    for (const path of PAGES) {
      test(`${path} — 가로로 넘치지 않음 · 메뉴 전부가 화면 안에 보임 (모바일은 아래 탭 바)`, async ({ page }) => {
        await page.goto(path);
        await page.waitForLoadState("networkidle");
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
        const header = page.getByRole("banner");
        const phone = width <= MOBILE_MAX;
        if (phone) await expect(header.getByRole("button", { name: /메뉴/ })).toHaveCount(0);
        const nav = phone ? page.getByRole("navigation", { name: "주요 페이지" }) : header.getByRole("navigation");
        for (const name of phone ? TABS : MENU) {
          const link = nav.getByRole("link", { name, exact: true });
          await expect(link, `메뉴 "${name}"`).toBeVisible();
          const box = await link.boundingBox();
          expect(box!.x, `메뉴 "${name}" 왼쪽`).toBeGreaterThanOrEqual(0);
          expect(box!.x + box!.width, `메뉴 "${name}" 오른쪽`).toBeLessThanOrEqual(width);
        }
      });
    }
  });
}
