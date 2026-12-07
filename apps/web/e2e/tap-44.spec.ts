// 작업 0268 — 휴대폰(폭 390)에서 누르는 자리가 44px 이상 (시안 42 A안 · 사용자 결정: 둘 다 추천안) · 테스트 먼저는 아님(builder 구현 뒤 확인) · 기능 테스트(@design 아님: 사용자가 정한 조건)
//   조건: 보이는 모양 · 크기 · 위치는 그대로 두고 "눌리는 영역"만 높이 44px 이상(폭이 44px 미만인 것은 폭도) · 넓힌 영역끼리 겹치지 않음(맞닿음은 됨)
//   "눌리는 영역" = 요소 자신 + 보이지 않는 덧칸(::after) 을 합친, 실제로 눌림이 그 요소로 가는 범위 — 가운데에서 위 · 아래 · 옆으로 0.5px 씩 가며 document.elementFromPoint 가 그 요소(또는 안쪽)를 가리키는 한 구간
//     (덧칸이 부모 칸의 overflow 에 잘리거나 이웃 위에 덮이면 그 부분은 눌림이 안 가므로 영역에서 빠짐)
//   겹침 = 두 요소의 눌리는 영역(요소 상자 + ::after 상자의 합) 사이 겹치는 넓이가 있음(맞닿음 · 0.5px 이하는 겹침 아님)
//   보이는 크기 = 요소 자신의 상자(::after 제외)가 작업서가 잰 값 ± 2px 안(키우지 않음)
//   제외(작업서 · lead): 여행 타이밍 창밖 달 버튼(window-month) · /geo · /log — 범례 탭 3개는 사용자 결정(4px 늘려서 맞춤)으로 대상에 넣음
import { expect, test } from "@playwright/test";
import { forceDefaultHero } from "./default-hero";

test.beforeEach(async ({ page }) => {
  await forceDefaultHero(page);
});

test.describe("휴대폰 390px — 누르는 자리 44px 이상 (작업 0268)", () => {

  test("넓은 화면(1280)에서는 덧칸이 없음 — 눌리는 영역이 보이는 모양 그대로(넓히지 않음)", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const chip = page.locator('[data-testid="year-link"]').first();
    test.skip((await chip.count()) === 0, "year-link 없음");
    const after = await chip.evaluate((el) => { const a = getComputedStyle(el, "::after"); return { content: a.content, h: parseFloat(a.height) || 0, r: el.getBoundingClientRect().height }; });
    expect(after.content === "none" || after.content === "normal" || after.h <= after.r + 0.5, "덧칸이 없거나 요소보다 크지 않음(넓은 화면 모양 그대로)").toBe(true);
  });
});
