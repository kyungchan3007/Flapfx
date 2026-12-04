// 접근성 자동 점검 (작업 0470 · #551) — 7페이지 × 375 · 1280 · 크롬만 · WCAG 2.0 · 2.1 · 2.2 A/AA
//   위반이 있어도 점검은 실패가 아님 — 결과만 test-results/axe/<n>.json 에 남기고 리포트 스크립트가 한 줄로 요약
//   파일 모양: { page, width, violations: [{ id, targets: string[] }] } (응답 · 화면 안의 글은 남기지 않음)
//   제외: 위 환율 띠 .rt-name · .rt-amount 의 색 대비 — 색은 시안 결정 전이라 매일 같은 위반이 찍힘 (다른 규칙은 그대로 봄)
import { mkdirSync, writeFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { forceDefaultHero } from "../e2e/default-hero";

const PAGES = ["/", "/currencies", "/currencies/USD", "/prices", "/flights", "/calc", "/about"];
const WIDTHS = [375, 1280];
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"];
const CONTRAST_SKIP = ".rt-name, .rt-amount";

for (const width of WIDTHS) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: 800 } });
    for (const [i, path] of PAGES.entries()) {
      test(`${path} — 접근성 자동 점검 (위반은 기록만)`, async ({ page, browserName }) => {
        test.skip(browserName !== "chromium", "접근성 점검은 크롬에서 한 번만");
        await page.emulateMedia({ reducedMotion: "reduce" }); // 움직이는 중간 색 · 투명도 오탐 줄이기
        await forceDefaultHero(page);
        const res = await page.goto(path);
        expect(res?.ok(), "페이지를 열지 못함").toBe(true);
        await page.waitForLoadState("networkidle");

        const found = await new AxeBuilder({ page }).withTags(TAGS).analyze();
        expect(found.passes.length, "axe 가 아무것도 검사하지 않음").toBeGreaterThan(0);
        const violations: { id: string; targets: string[] }[] = [];
        for (const v of found.violations) {
          let targets = v.nodes.map((n) => n.target.join(" "));
          if (v.id === "color-contrast") {
            targets = await page.evaluate(([list, skip]) => (list as string[]).filter((s) => !document.querySelector(s)?.closest(skip as string)), [targets, CONTRAST_SKIP] as const);
          }
          if (targets.length) violations.push({ id: v.id, targets });
        }
        mkdirSync("test-results/axe", { recursive: true });
        writeFileSync(`test-results/axe/${width}-${i}.json`, JSON.stringify({ page: path, width, violations }, null, 2));
        if (violations.length) console.log(`접근성 ${path} ${width}px: ${violations.map((v) => `${v.id}(${v.targets.length}) ${v.targets.slice(0, 3).join(" | ")}`).join(" · ")}`);
      });
    }
  });
}
