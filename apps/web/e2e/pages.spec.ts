// 나머지 화면 — 작업 0170 (디자인 변경 ③) · 실행은 lead 가 PR 직전에 (빌드한 사이트를 읽음 · 단위 테스트가 아니라 여기서는 문구 · 쌓임 순서 · 연결만)
// 값은 날마다 · 자료 유무에 따라 달라서 동작 · 순서 · 문구만 봄
//   builder · geo 가 다는 표시: src/checks/pages-redesign.test.ts 머리 주석의 data-testid 목록
//   모바일 쌓임 순서(Figma 설명)는 "휴대폰" 프로젝트에서만 · 2단 배치(입력 왼쪽 · 결과 오른쪽 등)는 "넓은 화면" 프로젝트에서만
import { type Page, expect, test } from "@playwright/test";
import { hydrated, openMenuIfCollapsed } from "./helpers";
import { forceDefaultHero } from "./default-hero";

test.beforeEach(async ({ page }) => {
  await forceDefaultHero(page);
});
const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);

test.describe("통화 /currencies/USD (SR-CUR-01)", () => {

  test("그래프 최고 · 최저 금액 — 카드와 같은 값 · 기간을 바꾸면 그 기간 값 · 라벨이 그래프 안 (작업 0175)", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" }); // 카드 숫자가 카운트업 중이면 값이 달라 보임 (작업 0219) — 움직임 줄이기는 처음부터 최종 값
    await page.goto("/currencies/USD");
    const detail = tid(page, "currency-detail");
    const group = page.getByRole("group", { name: "기간" });
    const num = (t: string | null) => Number((t ?? "").replace(/[^\d.]/g, ""));
    await group.getByRole("button", { name: "1년" }).click();
    // 작업 0219 그래프 2D — 최고 · 최저 점의 꼬리표(공통 선 그래프 chart-mark)
    const maxLabel = detail.locator('[data-testid="chart-mark"][data-kind="max"]');
    const minLabel = detail.locator('[data-testid="chart-mark"][data-kind="min"]');
    await expect(maxLabel).toHaveText(/^최고 [\d,]+(\.\d+)?원$/);
    await expect(minLabel).toHaveText(/^최저 [\d,]+(\.\d+)?원$/);
    const [max1y, min1y] = [num(await maxLabel.textContent()), num(await minLabel.textContent())];
    // 위 '1년 최저 · 최고' 카드와 같은 값 (카드는 정수 표기일 수 있어 0.6 이하 차이 허용)
    const card = async (label: string) => num((await detail.getByText(label, { exact: true }).locator("xpath=..").textContent())?.replace(label, "") ?? "");
    expect(Math.abs(max1y - (await card("1년 최고")))).toBeLessThanOrEqual(0.6);
    expect(Math.abs(min1y - (await card("1년 최저")))).toBeLessThanOrEqual(0.6);
    // 1개월로 바꾸면 그 기간의 최고 · 최저 (1년 범위 안 · 같거나 좁아짐)
    await group.getByRole("button", { name: "1개월" }).click();
    await expect(page.getByRole("img", { name: /^1개월 흐름 — / })).toBeVisible();
    const [max1m, min1m] = [num(await maxLabel.textContent()), num(await minLabel.textContent())];
    expect(max1m).toBeLessThanOrEqual(max1y + 0.01);
    expect(min1m).toBeGreaterThanOrEqual(min1y - 0.01);
    expect(max1m).toBeGreaterThanOrEqual(min1m);
    // 라벨이 그래프(svg)를 벗어나 잘리지 않음 · 두 라벨이 서로 안 겹침 (휴대폰 포함)
    const svg = await detail.getByRole("img", { name: /흐름 — / }).boundingBox();
    const [a, b] = [await maxLabel.boundingBox(), await minLabel.boundingBox()];
    if (!svg || !a || !b) throw new Error("그래프 · 라벨이 없음");
    for (const [name, box] of [["최고", a], ["최저", b]] as const) {
      expect(box.x, `${name} 왼쪽`).toBeGreaterThanOrEqual(svg.x - 1);
      expect(box.x + box.width, `${name} 오른쪽`).toBeLessThanOrEqual(svg.x + svg.width + 1);
    }
    expect(a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height, "두 라벨이 겹침").toBe(false);
  });
});

test.describe("여행 타이밍 /flights (SR-TRV-01)", () => {
  test("큰 문장 · 지수가 없으면 '준비 중' · 그래프 · 비행기 · 카드 없음 / 있으면 모두 보임 @wide", async ({ page }) => {
    await page.goto("/flights");
    const title = page.getByRole("heading", { level: 1 });
    await expect(title).toBeVisible();
    if ((await title.textContent())?.includes("준비 중")) {
      await expect(tid(page, "travel-graph")).toHaveCount(0);
      await expect(tid(page, "yoy-cards")).toHaveCount(0);
    } else {
      await expect(tid(page, "travel-graph")).toBeVisible();
      await expect(tid(page, "travel-legend")).toContainText("국제항공료");
    }
  });
});

// 작업 0193 — 통화 상세의 "이 통화 쓰는 나라 물가 보기" 를 누르면 그 통화를 쓰는 나라만 보임 → 전체 보기로 돌아감 · 작업 0481: 주소는 /prices/currency/<코드> 정적 페이지
test.describe("여행 물가 — 통화로 거르기 (작업 0193)", () => {
  const bandsOf = (page: Page) => tid(page, "price-bands");
  const filtered = (page: Page) => page.getByTestId("price-filter");
  // 전체 목록은 구간마다 나라 2곳만 보이고 나머지는 "나라 더 보기" 로 펼침 — 전체 목록 확인은 펼친 뒤에
  const openAll = async (page: Page) => {
    const more = bandsOf(page).getByRole("button", { name: /나라 더 보기/ });
    await hydrated(more); // 이어받기 전에 누르면 눌림이 무시됨 (작업 0242)
    await more.click();
    await expect(bandsOf(page).getByRole("button", { name: "나라 접기" })).toBeVisible();
  };

  test("상세 → 링크 → 그 통화 나라만 · 안내 · 전체 보기 @wide @critical", async ({ page }) => {
    await page.goto("/currencies/JPY");
    const toPrices = tid(page, "currency-detail").getByRole("link", { name: /이 통화 쓰는 나라 물가 보기/ });
    await hydrated(toPrices); // 이어받기 전에 누르면 눌림이 무시되어 주소가 안 바뀜 (CI: /currencies/JPY 에 머묾 · 작업 0242)
    await toPrices.click();
    await expect(page).toHaveURL(/\/prices\/currency\/JPY\/?$/);
    await expect(filtered(page)).toContainText("엔화를 쓰는 나라 1곳");
    await expect(bandsOf(page)).toContainText("일본");
    await expect(bandsOf(page)).not.toContainText("태국");
    await expect(bandsOf(page)).not.toContainText("미국");
    const showAll = filtered(page).getByRole("link", { name: /전체 보기/ });
    await hydrated(showAll);
    await showAll.click();
    await expect(page).toHaveURL(/\/prices\/?$/);
    await expect(filtered(page)).toHaveCount(0);
    await openAll(page);
    await expect(bandsOf(page)).toContainText("태국");
    await expect(bandsOf(page)).toContainText("일본");
  });
});

test("메뉴 — 새 화면으로 이동 (휴대폰은 메뉴 버튼을 먼저 펼침) @critical", async ({ page }) => {
  // 작업실 · GEO 측정 사이 이동은 어드민 틀에서 (admin.spec.ts · 작업 0302 · 0303)
  await page.goto("/");
  await openMenuIfCollapsed(page);
  await page.getByRole("banner").getByRole("navigation").getByRole("link", { name: "직구 계산", exact: true }).click();
  await expect(page).toHaveURL(/\/calc\/?$/);
});
