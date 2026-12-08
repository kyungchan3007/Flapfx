import { test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    try {
      localStorage.setItem("flapfx:intro-off", "1");
    } catch {}
    // scrollTo 호출 기록 — 누름이 smooth 인지 확인용(테스트 자신의 이동은 scrollTop 으로 해서 기록에 안 섞임)
    const w = window as unknown as { __scrollCalls: unknown[] };
    w.__scrollCalls = [];
    const orig = window.scrollTo.bind(window);
    window.scrollTo = ((...a: unknown[]) => {
      w.__scrollCalls.push(a);
      return (orig as (...x: unknown[]) => void)(...a);
    }) as typeof window.scrollTo;
  });
});
