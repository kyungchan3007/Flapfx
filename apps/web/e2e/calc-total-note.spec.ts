// 작업 0296 — 직구: 합계를 못 구할 때의 큰 숫자 안내 · 휴대폰 요약 띠를 합계로 · 큰 제목에서 "한도 초과" 빼기 (사용자 결정: 시안 65 추천안 · 큰 제목의 한도 초과 문구 삭제)
//   ① 합계를 못 구할 때(한도 넘음 · 관세율 없음)만 결과 카드 머리 아래 안내 줄 "아래 금액은 물건 값입니다 · 관세율을 넣으면 합계로 바뀝니다" — 합계가 있을 때 · 한도 안에는 없음 · 줄은 h-14 칸 안
//   ② 휴대폰 요약 띠 세 상태: 합계 있음 "모두 합쳐 약 {합계}원" · 관세율 없음 "물건 값 {물건 값}원 · 관세율 필요" · 한도 안 "{물건 값}원 · 면세 한도 안"(그대로) · 높이 h-14(56px) 고정 · 글이 잘리지 않음 · 가로 넘침 없음
//   ③ 큰 제목: 한도 넘음 · 관세율 없음 → "관세율을 넣어 보세요"("한도 초과" 없음) ④ 상태를 바꿔도 아래 칸이 밀리지 않음 · 가로 넘침 0 (작업 0208)
//   두 프로젝트에서 돌며 폭은 테스트 안에서 정함(요약 띠는 휴대폰 폭(640 미만)에서만 보임)
import { type Page, expect, test } from "@playwright/test";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const slot = (page: Page, s: string) => page.locator(`[data-testid="calc-result"] [data-testid="rolling-number"][data-slot="${s}"]`);
const NOTE = "아래 금액은 물건 값입니다 · 관세율을 넣으면 합계로 바뀝니다";

async function open(page: Page, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/calc");
  test.skip((await tid(page, "calc-limit-fill").count()) === 0, "환율 자료 없음");
}
async function set(page: Page, price: string, duty: string) {
  await page.locator("#currency").selectOption("USD");
  await page.locator("#price").fill(price);
  await page.locator("#duty").fill(duty);
  await expect.poll(async () => page.locator('[data-testid="calc-result"] [data-testid="rolling-number"][data-state="rolling"]').count(), { timeout: 8000 }).toBe(0);
  await page.waitForTimeout(150);
}
const val = async (page: Page, s: string) => ((await slot(page, s).count()) ? Number(await slot(page, s).first().getAttribute("data-value")) : null);
const noteLoc = (page: Page) => tid(page, "calc-tag-top").getByText(NOTE);

for (const width of [1280, 390]) {
  test.describe(`직구 합계 안내 (작업 0296 · ${width})`, () => {
    test("① 합계를 못 구할 때(한도 넘음 · 관세율 없음)만 안내 줄 — 합계 있음 · 한도 안 · 빈 값에는 없음 · 큰 숫자는 물건 값 @wide", async ({ page }) => {
      await open(page, width);
      await set(page, "400", "");
      await expect(noteLoc(page), "합계를 못 구함").toBeVisible();
      expect(await val(page, "big"), "큰 숫자 = 물건 값").toBe(await val(page, "price"));
      await set(page, "400", "8");
      await expect(noteLoc(page), "합계 있음").toHaveCount(0);
      await set(page, "100", "");
      await expect(noteLoc(page), "한도 안").toHaveCount(0);
      await set(page, "", "");
      await expect(noteLoc(page), "빈 값").toHaveCount(0);
      await expect(tid(page, "calc-tag-top"), "합계 안내 글이 다른 곳에도 없음").not.toContainText("관세율을 넣으면 합계로 바뀝니다");
    });
  });
}
