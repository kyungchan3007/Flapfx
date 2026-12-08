// 작업 0471 (#604 · WCAG 2.5.3) — 접근 이름은 화면에 보이는 글로 시작하고 자세한 뜻은 뒤에 " · " 로 · 6종
//   axe label-content-name-mismatch 0 (4페이지 × 375 · 1280) 와 시안의 이름 모양
import AxeBuilder from "@axe-core/playwright";
import { type Page, expect, test } from "@playwright/test";

const open = async (page: Page, path: string, width: number) => {
  await page.setViewportSize({ width, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
};

// 작업 0505: 넓은 화면 프로젝트는 1280 · 휴대폰 프로젝트는 375 한 번씩
  for (const path of ["/", "/currencies", "/prices", "/flights"]) {
    test(`${path} — 보이는 글과 접근 이름이 어긋난 곳 0 (axe)`, async ({ page, isMobile }) => {
      await open(page, path, isMobile ? 375 : 1280);
      const r = await new AxeBuilder({ page }).withRules(["label-content-name-mismatch"]).analyze();
      const bad = r.violations.flatMap((v) => v.nodes.map((n) => n.html.slice(0, 160)));
      expect(bad.slice(0, 5), `어긋난 곳 ${bad.length}`).toEqual([]);
    });
  }
