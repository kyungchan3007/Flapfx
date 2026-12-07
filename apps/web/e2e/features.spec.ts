// 오늘(2026-10-30) 만든 기능이 실제 브라우저에서 도는지 — 값은 날마다 바뀌어서 동작 · 모양만 봄 (작업 0101)
import { type Page, expect, test } from "@playwright/test";
import { forceDefaultHero } from "./default-hero";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);

test.beforeEach(async ({ page }) => {
  await forceDefaultHero(page);
});

// 실제로 바꿀 때 — 시안(작업 0170 · Figma 02): 외화 입력 하나 "=" 노란 원화 결과칸 · 빠른 금액 칩 (예전 원화 ↔ 외화 두 칸 계산기는 시안에 없어 바뀜 · 작업 0086)
test("환율 계산기 — 외화를 넣으면 원화 결과가 바뀜 · 글자는 안 들어감 (작업 0086 · 0170 · 0463) @wide @critical", async ({ page }) => {
  await page.goto("/currencies/USD");
  const box = page.getByTestId("converter");
  const input = box.locator("input");
  // 작업 0219: 결과는 글자판 — 화면 읽기 이름(aria-label)이 결과 글 한 문장
  const result = box.getByTestId("converter-board").getByTestId("flap-board");
  await expect(input).toHaveCount(1); // 입력칸은 외화 하나
  await input.fill("100");
  await expect(result).toHaveAttribute("aria-label", /^\d[\d,]*(\.\d+)?원$/);
  const first = await result.getAttribute("aria-label");
  await input.fill("200");
  await expect(result).not.toHaveAttribute("aria-label", first ?? "");
  await expect(result).toHaveAttribute("aria-label", /^\d[\d,]*(\.\d+)?원$/);
  const kept = await result.getAttribute("aria-label");
  await input.press("End");
  await input.pressSequentially("a-$");
  await expect(input).toHaveValue("200");
  await expect(result).toHaveAttribute("aria-label", kept ?? "");
});

// 작업 0498: 나라를 바꿔도 예산 카드 높이가 그대로(통화 없는 나라도 같은 줄 자리 · 연도는 항상 보임) — 머리 큰 제목 줄 수에 따른 아래 구역 이동은 이 확인 밖(별도 보고)
// 작업 0505: 넓은 화면 프로젝트는 1440 · 휴대폰 프로젝트는 390 한 번씩
test("여행 예산 — 나라를 모두 바꿔 봐도 카드 높이가 그대로 · 모든 나라에 물가 기준 연도", async ({ page, isMobile }) => {
    const width = isMobile ? 390 : 1440;
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/prices?country=THA#budget");
    const select = page.locator("#budget select");
    await expect(select).toHaveValue("THA");
    await page.evaluate(() => document.fonts.ready);
    const read = () => page.evaluate(() => {
      const card = document.querySelector("#budget") as HTMLElement;
      const r = card.getBoundingClientRect();
      // 카드 아래에서 가장 가까운 구역(section) 위쪽 + 문서 전체 높이
      const tops = [...document.querySelectorAll("main section")].filter((e) => e !== card && !card.contains(e) && e.getBoundingClientRect().top >= r.bottom - 1).map((e) => e.getBoundingClientRect().top + scrollY);
      return { h: Math.round(r.height * 10) / 10, below: Math.round(Math.min(...tops, 1e6) * 10) / 10, doc: document.documentElement.scrollHeight };
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1500); // 첫 등장 처리(구역 자리 잡기)가 끝난 뒤의 높이를 기준으로
    await select.selectOption("THA"); // 주소로 들어온 처음 모양과 고른 뒤 모양이 달라 고른 뒤를 기준으로
    await page.waitForTimeout(600);
    const base = await read();
    const codes = await select.locator("option").evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value));
    expect(codes.length, "나라 수").toBeGreaterThan(5);
    let checked = 0;
    for (const code of codes) {
      await select.selectOption(code);
      await page.waitForTimeout(400);
      // 자료가 없는 나라(환율 · 물가 없음)는 "자료 없음" 안내가 대신 나옴 — 높이 비교 대상 아님(자료가 있는 나라끼리 같은 자리)
      if ((await tid(page, "budget-total").count()) === 0) continue;
      checked++;
      await expect(tid(page, "budget-note"), `${code} 기준 연도`).toContainText(/물가 \d{4}년 기준/);
      const now = await read();
      expect(Math.abs(now.h - base.h), `${code} 카드 높이`).toBeLessThanOrEqual(1); // 통화 없는 나라도 연도 줄이 같은 자리
    }
    expect(checked, "자료가 있는 나라 수").toBeGreaterThan(5);
});
