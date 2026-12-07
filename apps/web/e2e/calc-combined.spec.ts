// 작업 0350 — 직구 합산과세 e2e (시안 7 · 테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   요구: 물건 값 아래 "같은 판매자에게 같은 날 산 물건" 칸 · "+ 물건 더하기" · 지우기 · 합계로 한도 판단 · 막대 아래 문장 · 안내 문장(원문 그대로)
//   처음 들어온 /calc 는 예시 값(달러 · 180 · 미국 목록통관 한도 200 — 작업 0200)이라 합계 계산은 그 값 위에서 봄(달러는 환율에 상관없이 1 달러 = 1 달러)
//   builder 가 다는 표시(data-testid) — /calc 입력 카드 안
//     combined-items     "같은 판매자에게 같은 날 산 물건" 구역 (물건 값 아래 · 보내는 곳 위) — 글 칸 이름 · combined-note(안내 문장) · combined-add("+ 물건 더하기" 버튼)
//     combined-item      더한 물건 한 줄(칸 + 지우기) — 처음에 몇 줄 있어도 됨(0 줄 또는 1 줄) · 칸은 role textbox · 안에 오류 글
//     combined-remove    줄의 지우기 버튼 (눌러 지우기 · aria-label "물건 지우기")
//   결과 카드 안(막대 calc-limit-bar 아래): combined-sentence — "물건 두 개 합계 $180 + $60 = $240 · 하나씩은 한도 안이지만 합치면 넘습니다" (합치면 넘을 때만)
//   단위 테스트: calculator/combined.test.ts (경계 · 문장) · 출처 기록: checks/combined-source.test.ts
import { type Page, expect, test } from "@playwright/test";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const rows = (page: Page) => tid(page, "combined-item");
const SENTENCE = "물건 두 개 합계 $180 + $60 = $240 · 하나씩은 한도 안이지만 합치면 넘습니다";
// 작업 0496: 칸 아래 안내는 한 줄 · 원문은 접어 둔 자세한 설명(combined-detail · "합산과세란")에
const NOTE = "같은 판매자 · 같은 날은 합산";
const DETAIL = "같은 해외 판매자에게 같은 날 산 물건을 나눠 받거나, 한 운송장으로 함께 오는 물건은 합쳐서 면세 한도를 봅니다(합산과세). 판매자가 다르거나 산 날이 다르면 따로 봅니다.";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("flapfx:intro-off", "1"));
});

/** 더한 물건 한 줄을 더하고 그 줄의 칸에 값을 넣음 */
async function addItem(page: Page, value: string) {
  const before = await rows(page).count();
  await tid(page, "combined-add").click();
  await expect(rows(page)).toHaveCount(before + 1);
  await rows(page).last().getByRole("textbox").fill(value);
}

test.describe("칸 이름 · 안내 문장 (작업 0350)", () => {
  test("물건 값 아래 · 보내는 곳 위 — 칸 이름 · 안내 문장 원문 그대로 · 더하기 단추", async ({ page }) => {
    await page.goto("/calc");
    const section = tid(page, "combined-items");
    await expect(section).toBeVisible();
    await expect(section).toContainText("같은 판매자에게 같은 날 산 물건");
    await expect(tid(page, "combined-note")).toHaveText(NOTE);
    const detail = tid(page, "combined-detail");
    await expect(detail.locator("summary")).toHaveText("합산과세란");
    await detail.locator("summary").click();
    await expect(detail).toContainText(DETAIL);
    await expect(tid(page, "combined-add")).toHaveText("+ 물건 더하기");
    await expect(section).not.toContainText("함께 들어오는"); // 삭제된 입항일 기준 문구 아님
    const [price, box, route] = await Promise.all([page.locator("#price").boundingBox(), section.boundingBox(), page.getByRole("radiogroup", { name: "보내는 곳" }).boundingBox()]);
    expect(box!.y, "물건 값 칸 아래").toBeGreaterThanOrEqual(price!.y + price!.height - 1);
    expect(box!.y + box!.height, "보내는 곳 위").toBeLessThanOrEqual(route!.y + 1);
  });

  test("국제 배송비 칸 · 관세율 칸은 그대로 @wide", async ({ page }) => {
    await page.goto("/calc");
    await expect(page.getByLabel("국제 배송비")).toBeVisible();
    await expect(page.getByLabel("관세율 (%)")).toBeVisible();
  });
});

test.describe("물건 더하기 · 지우기 · 합계 문장 (작업 0350 · 시안 7-new)", () => {
  test("$180 예시 + $60 더하기 → 합계 $240 · 한도 $200 넘음 · 막대 아래 문장 시안 그대로", async ({ page }) => {
    await page.goto("/calc");
    await expect(page.locator("#price")).toHaveValue("180");
    await expect(tid(page, "combined-sentence"), "한 개일 때는 문장 없음").toHaveCount(0);
    await expect(tid(page, "calc-limit-bar")).toHaveAttribute("data-ratio", "0.9");
    await addItem(page, "60");
    await expect(tid(page, "combined-sentence")).toHaveText(SENTENCE);
    await expect(tid(page, "calc-limit-bar")).toHaveAttribute("data-ratio", "1.2");
    await expect(tid(page, "calc-result")).toContainText("넘");
    // 문장은 결과 카드 안 · 한도 막대 아래
    const [bar, sentence] = await Promise.all([tid(page, "calc-limit-bar").boundingBox(), tid(page, "combined-sentence").boundingBox()]);
    expect(sentence!.y, "막대 아래").toBeGreaterThanOrEqual(bar!.y + bar!.height - 1);
    expect(await tid(page, "calc-result").locator('[data-testid="combined-sentence"]').count()).toBe(1);
  });

  test("지우면 문장이 사라지고 합계가 원래대로 @wide", async ({ page }) => {
    await page.goto("/calc");
    const n0 = await rows(page).count();
    await addItem(page, "60");
    await expect(tid(page, "combined-sentence")).toBeVisible();
    await rows(page).last().locator('[data-testid="combined-remove"]').click();
    await expect(rows(page)).toHaveCount(n0);
    await expect(tid(page, "combined-sentence")).toHaveCount(0);
    await expect(tid(page, "calc-limit-bar")).toHaveAttribute("data-ratio", "0.9");
  });

  test("물건 셋 · 다섯 — 문장의 개수 말 · 더하기는 다섯 개까지(더한 물건 4개) 뒤에는 더 못 더함 @wide", async ({ page }) => {
    await page.goto("/calc");
    await page.locator("#price").fill("50");
    for (const v of ["50", "50", "50"]) await addItem(page, v); // 합계 200 = 한도 안
    await expect(tid(page, "combined-sentence")).toHaveCount(0);
    await addItem(page, "50"); // 다섯 개 합계 $250
    await expect(tid(page, "combined-sentence")).toHaveText("물건 다섯 개 합계 $50 + $50 + $50 + $50 + $50 = $250 · 하나씩은 한도 안이지만 합치면 넘습니다");
    expect(await rows(page).count()).toBeLessThanOrEqual(4);
    const add = tid(page, "combined-add");
    // 가득 차면 더하기를 막음 — 숨기거나 비활성
    if (await add.count()) {
      if (await add.isVisible()) await expect(add).toBeDisabled();
    }
    await expect(rows(page)).toHaveCount(4);
  });

  test("가로 넘침 없음 · 단추는 손가락 크기(44px 이상) — 물건 넷을 더한 상태", async ({ page }) => {
    await page.goto("/calc");
    for (const v of ["20", "20", "20", "20"]) await addItem(page, v);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    const rm = await rows(page).first().locator('[data-testid="combined-remove"]').boundingBox();
    expect(rm!.width).toBeGreaterThanOrEqual(44);
    expect(rm!.height).toBeGreaterThanOrEqual(44);
    await rows(page).last().locator('[data-testid="combined-remove"]').click();
    const add = await tid(page, "combined-add").boundingBox();
    expect(add!.height).toBeGreaterThanOrEqual(44);
  });
});

// 작업 0506 — 최소 폭 270 · 넓은 글꼴: 결과 카드의 글이 하나도 잘리지 않음
//   화면(body 가 가로를 clip 해 가로 스크롤 값은 0 으로 나옴)과 카드 상자 둘 다를 기준으로 봄 — 카드가 화면보다 넓어지는 것도 잘림
test.describe("270 · 넓은 글꼴 — 결과 카드가 잘리지 않음 (작업 0506)", () => {
  const WIDE_FONT = `*{font-family:"Arial Black","Verdana",sans-serif !important;letter-spacing:0.02em !important}`;
  const CASES: [string, (page: Page) => Promise<void>][] = [
    [
      "합산 가장 긴 경우(IDR 2,000,000.55 물건 5개)",
      async (page) => {
        await page.locator("#currency").selectOption("IDR");
        await page.locator("#price").fill("2000000.55");
        await page.locator("#duty").fill("100");
        for (let i = 0; i < 4; i++) await addItem(page, "2000000.55");
        await expect(tid(page, "combined-sentence")).toBeVisible();
      },
    ],
    [
      "가장 큰 금액(9999999999 · 관세 100%)",
      async (page) => {
        await page.locator("#price").fill("9999999999");
        await page.locator("#duty").fill("100");
      },
    ],
  ];

  for (const [name, set] of CASES) {
    test(`${name} — 카드가 화면 안 · 마지막 글까지 카드 안에 보임 · 굴러가는 숫자 12px 이상 @wide`, async ({ page }) => {
      await page.setViewportSize({ width: 270, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/calc");
      await page.addStyleTag({ content: WIDE_FONT });
      await set(page);
      await expect.poll(() => tid(page, "calc-result").locator('[data-testid="rolling-number"][data-state="rolling"]').count(), { timeout: 8000 }).toBe(0);
      await expect(tid(page, "calc-result").getByText("예상 금액입니다 · 세금은 통관 때 확정")).toBeVisible();
      const r = await tid(page, "calc-result").evaluate((card) => {
        const box = card.getBoundingClientRect();
        const vw = document.documentElement.clientWidth;
        const out = [...card.querySelectorAll('[data-testid="rolling-number"], p, dt, dd')]
          .filter((e) => e.checkVisibility() && e.getBoundingClientRect().width > 1 && !e.closest('[aria-hidden="true"]'))
          .filter((e) => {
            const x = e.getBoundingClientRect();
            return x.left < box.left - 1 || x.right > Math.min(box.right, vw) + 1 || x.bottom > box.bottom + 1;
          })
          .map((e) => `${e.tagName} ${e.getAttribute("data-slot") ?? (e.textContent ?? "").trim().slice(0, 20)}`);
        // 굴러가는 숫자(큰 숫자 · 내역 · 합계)는 칸에 맞춰 줄어도 12px 아래로 가지 않음 — 안쪽 글자까지 잼
        const sizes = [...card.querySelectorAll('[data-testid="rolling-number"]')].map((n) => ({ slot: n.getAttribute("data-slot") ?? "", px: Math.min(...[n, ...n.querySelectorAll("*")].map((e) => parseFloat(getComputedStyle(e).fontSize))) }));
        return { left: box.left, right: box.right, vw, clipped: card.scrollHeight - card.clientHeight, out, sizes };
      });
      expect.soft(r.left, "카드 왼쪽").toBeGreaterThanOrEqual(0);
      expect.soft(r.right, "카드 오른쪽이 화면 안").toBeLessThanOrEqual(r.vw);
      expect.soft(r.clipped, "카드 안에서 아래가 잘림").toBeLessThanOrEqual(1);
      expect.soft(r.out, "카드 · 화면 밖으로 나간 글").toEqual([]);
      expect.soft(r.sizes.map((s) => s.slot), "큰 숫자 · 합계를 잼").toEqual(expect.arrayContaining(["big", "total"]));
      expect.soft(r.sizes.filter((s) => s.px < 12), "12px 보다 작은 숫자").toEqual([]);
    });
  }

  // 391 부터는 이전 동작 그대로 — 바깥 카드가 overflow hidden · 가장 큰 금액을 넣어도 카드 폭이 변하지 않고 화면 안
  test("391px — 결과 카드는 바깥에서 자름(overflow hidden) · 가장 큰 금액에도 폭 그대로 · 화면 안 @wide", async ({ page }) => {
    await page.setViewportSize({ width: 391, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/calc");
    await page.addStyleTag({ content: WIDE_FONT });
    const card = tid(page, "calc-result");
    const before = (await card.boundingBox())!;
    await CASES[1][1](page);
    await expect.poll(() => card.locator('[data-testid="rolling-number"][data-state="rolling"]').count(), { timeout: 8000 }).toBe(0);
    const after = (await card.boundingBox())!;
    await expect(card).toHaveCSS("overflow", "hidden");
    expect(Math.abs(after.width - before.width), "카드 폭 변화").toBeLessThanOrEqual(1);
    expect(after.x, "카드 왼쪽").toBeGreaterThanOrEqual(0);
    expect(after.x + after.width, "카드 오른쪽").toBeLessThanOrEqual(391);
  });
});
