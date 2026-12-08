// 작업 0385 · 0436 — 첫 페이지 hero 캐러셀 e2e (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   0436: 장 세 장 card(12월 동남아 엽서) → board(동남아 안내판) → sea(여행 타이밍) · 각 7초 · 2026-12-31 23:59 KST 까지 · 뒤에는 sea 한 장
//   APG 캐러셀: region + group · 멈춤/재생 단추 · 숨은 장 inert · 점 단추 aria-current · 자동 넘김 중 aria-live=off
//   builder 표시: hero-carousel(data-auto) · hero-slide(data-slide · data-active) · hero-tabs · hero-tab(data-slide) · hero-prev · hero-next · hero-play · hero-live · hero-progress
//   두 동남아 장의 내용은 home-sea.spec.ts
import { test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("flapfx:intro-off", "1"));
});
