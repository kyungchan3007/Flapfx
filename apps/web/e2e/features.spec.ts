// 오늘(2026-10-30) 만든 기능이 실제 브라우저에서 도는지 — 값은 날마다 바뀌어서 동작 · 모양만 봄 (작업 0101)
import { expect, test } from "@playwright/test";
import { forceDefaultHero } from "./default-hero";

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
