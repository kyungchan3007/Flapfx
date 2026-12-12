// 작업 0227 모션 4번(숫자 굴러가기) — 직구 계산 결과 e2e · 테스트 먼저
//   작업 0552 · 0556: 띠는 칸마다 요소 하나 · 글자는 ::before 로 그려 검색 본문에 없음 · 보이는 숫자는 띠의 위치(칸 가운데가 걸린 줄)로 읽음
//   기준: 스크린샷 .tmp/lead-motion-1119/07-calc-4.png · 참고 구현 .tmp/motion-pages/m-calc.js · 원본 시안 .tmp/motion-1119/roll/index.html
//   굴러가는 숫자 부품 RollingNumber(packages/ui) DOM 계약 — 계산하는 곳마다 아래 뼈대 하나씩
//     <span data-testid="rolling-number" data-slot="big|usd|price|taxable|duty|vat|total" data-value="242136"(반올림한 정수) data-final="242,136원"(보이는 최종 글) data-state="idle|rolling">
//       <span data-testid="roll-prefix">$</span>            (있을 때만 · 굴러가지 않음)
//       <span aria-hidden="true">                            (굴러가는 칸 묶음 · 화면 읽기에서 빠짐)
//         <span data-testid="roll-cell" data-kind="digit" data-digit="2" [data-moving="true"(굴러가는 중에만)]><span data-testid="roll-strip">0 1 … 9 (여러 벌)</span></span>   (한 칸 = 자리 하나 · 위 칸이 막대 한 줄 높이로 가림)
//         <span data-testid="roll-cell" data-kind="comma">,</span>                 (쉼표 · 띠 없음)
//       </span>
//       <span data-testid="roll-suffix" aria-hidden="true">원</span>               (굴러가지 않음)
//       <span data-testid="roll-sr">242,136원</span>                               (화면 읽기용 최종 값 한 번 · 눈에는 안 보임)
//     </span>
//   slot 의미: big = 위 남색 큰 금액 · usd = 막대 아래 $ 금액(prefix $ · suffix 없음) · price · taxable · duty · vat · total = 아래 내역의 원화 금액
//   보이는 숫자 = 칸 안에서 가려진 띠의 위치로 읽음(각 칸의 가운데에 걸린 띠 숫자) — 멈춘 뒤 data-digit · data-value 와 정확히 같아야 함
//   데이터 없음(가짜 API 가 없어 결과가 안 나오는 경우)만 건너뜀 — 구현이 없어서 건너뛰지 않음(결과 칸 calc-limit-fill 은 지금 화면에도 있음)
import { type Locator, type Page, expect, test } from "@playwright/test";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const SLOTS = ["big", "usd", "price", "taxable", "duty", "vat", "total"] as const;
type Slot = (typeof SLOTS)[number];
const roll = (page: Page, slot: Slot) => page.locator(`[data-testid="calc-result"] [data-testid="rolling-number"][data-slot="${slot}"]`);
const en = (n: number) => n.toLocaleString("en-US");

async function ready(page: Page) {
  await page.goto("/calc");
  return (await tid(page, "calc-limit-fill").count()) > 0;
}
const setInputs = async (page: Page, o: { currency?: string; price?: string; shipping?: string; duty?: string }) => {
  if (o.currency) await page.locator("#currency").selectOption(o.currency);
  if (o.price !== undefined) await page.locator("#price").fill(o.price);
  if (o.shipping !== undefined) await page.locator("#shipping").fill(o.shipping);
  if (o.duty !== undefined) await page.locator("#duty").fill(o.duty);
};

/** 한 숫자 부품의 지금 모습 — 보이는 숫자는 띠의 실제 위치로 읽음 */
async function snap(root: Locator) {
  return root.evaluate((el) => {
    const q = (s: string) => [...el.querySelectorAll(s)] as HTMLElement[];
    const cells = q('[data-testid="roll-cell"]').filter((c) => c.getBoundingClientRect().width >= 0.5);
    let visible = "";
    for (const c of cells) {
      if (c.getAttribute("data-kind") === "comma") { visible += ","; continue; }
      const cr = c.getBoundingClientRect();
      let t = "?";
      // 띠는 칸마다 요소 하나(작업 0556) — 칸 가운데가 띠의 몇 번째 줄에 걸렸는지로 읽음 (줄 높이 = 칸 높이 · 0~9 반복)
      const sr = c.querySelector('[data-testid="roll-strip"]')?.getBoundingClientRect();
      if (sr && cr.height > 0) {
        const row = Math.floor((cr.top + cr.height / 2 - sr.top) / cr.height);
        if (row >= 0 && row < Math.round(sr.height / cr.height)) t = String(row % 10);
      }
      visible += t;
    }
    return {
      value: el.getAttribute("data-value"), final: el.getAttribute("data-final"), state: el.getAttribute("data-state"),
      sr: el.querySelector('[data-testid="roll-sr"]')?.textContent ?? null, visible, moving: q('[data-moving="true"]').length,
      suffix: q('[data-testid="roll-suffix"]').map((x) => x.textContent), prefix: q('[data-testid="roll-prefix"]').map((x) => x.textContent),
      anims: (el as unknown as { getAnimations(o: object): unknown[] }).getAnimations({ subtree: true }).length,
    };
  });
}
/** 멈출 때까지 기다린 뒤 최종 값과 정확히 같은지 */
async function expectSettled(root: Locator, value: number, label: string) {
  await expect.poll(async () => { const s = await snap(root); return s.moving === 0 && s.state === "idle"; }, { message: `${label} 멈춤`, timeout: 4000 }).toBe(true);
  // 값이 바뀐 바로 그 프레임에 띠 위치가 아직 안 맞을 수 있어(한 프레임) 보이는 숫자는 잠깐 기다려 확인
  await expect.poll(async () => (await snap(root)).visible, { message: `${label} 보이는 숫자`, timeout: 1000 }).toBe(en(value));
  const s = await snap(root);
  const slot = await root.getAttribute("data-slot");
  const unit = slot === "usd" ? "" : "원";
  const pre = slot === "usd" ? "$" : "";
  expect(s.value, `${label} data-value`).toBe(String(value));
  expect(s.final, `${label} data-final`).toBe(`${pre}${en(value)}${unit}`);
  expect(s.sr, `${label} 읽기용 글`).toBe(s.final);
  expect(s.visible, `${label} 보이는 숫자`).toBe(en(value));
  expect(s.suffix, `${label} 단위`).toEqual(unit ? [unit] : []);
  expect(s.prefix, `${label} 앞 기호`).toEqual(pre ? [pre] : []);
  expect(s.anims, `${label} 남은 움직임`).toBe(0);
}
const valueOf = async (root: Locator) => Number(await root.getAttribute("data-value"));
/** 지금 화면에 있는 자리들의 값 */
async function values(page: Page) {
  const out: Partial<Record<Slot, number>> = {};
  for (const s of SLOTS) if ((await roll(page, s).count()) > 0) out[s] = await valueOf(roll(page, s));
  return out;
}
async function settleAll(page: Page, label: string) {
  for (const s of SLOTS) if ((await roll(page, s).count()) > 0) await expectSettled(roll(page, s), await valueOf(roll(page, s)), `${label} ${s}`);
}

test.describe("직구 계산 — 숫자 굴러가기 (작업 0227 · 모션 4번)", () => {

  test("한도 안 → 넘음으로 바뀔 때 · 넘음 → 안으로 — 합계 · 관세 · 부가세가 굴러 0 으로/값으로 (과세 가격 칸의 글 '한도 안이라 계산하지 않음' — 작업 0282 문구) @wide @critical", async ({ page }) => {
    test.skip(!(await ready(page)), "환율 자료 없음");
    await setInputs(page, { currency: "USD", price: "100", shipping: "", duty: "" });
    await settleAll(page, "한도 안");
    let v = await values(page);
    expect(v.duty, "한도 안 관세").toBe(0);
    expect(v.vat, "한도 안 부가세").toBe(0);
    expect(v.total, "한도 안 합계 = 물건 값").toBe(v.price);
    await expect(roll(page, "taxable"), "한도 안 과세 가격 자리").toHaveCount(0);
    await expect(tid(page, "calc-tag-bottom")).toContainText("한도 안이라 계산하지 않음");
    await expect(tid(page, "calc-tag-top")).toContainText("면세 한도 안");
    await setInputs(page, { price: "400", duty: "8" });
    await expect.poll(async () => await roll(page, "vat").count(), { timeout: 2000 }).toBe(1);
    await settleAll(page, "넘음");
    v = await values(page);
    expect(v.taxable!).toBeGreaterThan(0);
    expect(v.duty!).toBeGreaterThan(0);
    await setInputs(page, { price: "100" });
    await settleAll(page, "다시 안");
    v = await values(page);
    expect(v.duty).toBe(0);
    expect(v.vat).toBe(0);
    expect(v.total).toBe(v.price);
  });
});
