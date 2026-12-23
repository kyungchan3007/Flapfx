// 직구 큰 숫자 · 안내 줄 · 합산 · 한도 막대 · 과세환율 — e2e calc-big-total · calc-total-note · calc-combined · calc-redesign 에서 옮김 (작업 0510)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";
import { allowMotion } from "../_play/motion";
import { byId, rect } from "../_play/page";
import { rate } from "../_fixtures/fx";
import { at } from "../_play/viewport";
import { finishAnimations, withClock } from "../../../ui/stories/_play/clock";
import { Calc, closeResult, enter, openResult, setDuty, slot, HIDDEN } from "./calc";

const meta = { title: "운영/calc/값", parameters: { layout: "fullscreen" }, render: () => <Calc /> } satisfies Meta;
export default meta;
type Story = StoryObj;

const NOTE = "아래 금액은 물건 값입니다 · 관세율을 넣으면 합계로 바뀝니다";
const num = (c: Element, name: string) => (slot(c, name) ? Number(slot(c, name)!.dataset.value) : null);
const note = (c: Element) => [...c.querySelector('[data-testid="calc-tag-top"]')!.querySelectorAll("p")].filter((p) => p.textContent === NOTE);

export const BigNumber: Story = {
  name: "큰 숫자 = 합계 · 합계를 못 구하면 물건 값 · 그때만 안내 줄",
  play: async ({ canvasElement: c }) => {
    await enter(c, "100", "");
    await expect(num(c, "big")).not.toBeNull();
    await expect([num(c, "big"), num(c, "big")]).toEqual([num(c, "price"), num(c, "total")]);
    await expect(byId(c, "calc-tag-top").textContent).toContain("면세 한도 이내");
    await expect(note(c)).toHaveLength(0);

    await enter(c, "400", "8");
    const [big, total, price, taxable, duty, vat] = ["big", "total", "price", "taxable", "duty", "vat"].map((s) => num(c, s)!);
    await expect(big).toBe(total);
    await expect(big).toBeGreaterThan(price);
    await expect(Math.abs(total - (taxable + duty + vat))).toBeLessThanOrEqual(3);
    await expect(slot(c, "big")!.dataset.final).toBe(`${big.toLocaleString("en-US")}원`);
    await expect(note(c)).toHaveLength(0);

    await enter(c, "400", "");
    await expect(num(c, "total")).toBeNull();
    await expect(num(c, "big")).toBe(num(c, "price"));
    await expect(note(c)).toHaveLength(1);
    await expect(note(await openResult())[0] ?? note(c)[0]).toBeVisible();
    await closeResult();

    await enter(c, "", "");
    await expect(note(c)).toHaveLength(0);
    await expect(byId(c, "calc-tag-top").textContent).not.toContain("관세율을 넣으면 합계로 바뀝니다");
  },
};

const rows = (c: Element) => [...c.querySelectorAll<HTMLElement>('[data-testid="combined-item"]')];
async function addItem(c: Element, v: string) {
  const before = rows(c).length;
  await userEvent.click(byId(c, "combined-add"));
  await expect(rows(c)).toHaveLength(before + 1);
  await userEvent.type(within(rows(c).at(-1)!).getByRole("textbox"), v);
}
const sentence = (c: Element) => [...c.querySelectorAll<HTMLElement>('[data-testid="combined-sentence"]')];
const priceBox = (c: Element) => c.querySelector<HTMLInputElement>("#price")!;
const fill = async (c: Element, selector: string, v: string) => {
  const el = c.querySelector<HTMLInputElement>(selector)!;
  await userEvent.clear(el);
  await userEvent.type(el, v);
};

export const Combined: Story = {
  name: "$180 + $60 → 합계 문장은 결과 카드 안 막대 아래",
  play: async ({ canvasElement: c }) => {
    await expect(priceBox(c).value).toBe("180");
    await expect(sentence(c)).toHaveLength(0);
    await expect(byId(c, "calc-limit-bar")).toHaveAttribute("data-ratio", "0.9");
    await addItem(c, "60");
    await expect(sentence(c)).toHaveLength(1);
    await expect(sentence(c)[0]).toHaveTextContent("물건 두 개 합계 $180 + $60 = $240 · 하나씩은 한도 안이지만 합치면 넘습니다");
    await expect(byId(c, "calc-limit-bar")).toHaveAttribute("data-ratio", "1.2");
    await expect(byId(c, "calc-tag-top").textContent).toContain("넘");
    await expect(byId(c, "calc-result").contains(sentence(c)[0])).toBe(true);
    await expect(rect(sentence(c)[0]).top).toBeGreaterThanOrEqual(rect(byId(c, "calc-limit-bar")).bottom - 1);
  },
};

export const CombinedMax: Story = {
  name: "물건 다섯 개까지 · 개수 말",
  play: async ({ canvasElement: c }) => {
    await fill(c, "#price", "50");
    for (const v of ["50", "50", "50"]) await addItem(c, v);
    await expect(sentence(c)).toHaveLength(0);
    await addItem(c, "50");
    await expect(sentence(c)[0]).toHaveTextContent("물건 다섯 개 합계 $50 + $50 + $50 + $50 + $50 = $250 · 하나씩은 한도 안이지만 합치면 넘습니다");
    await expect(rows(c)).toHaveLength(4);
    const add = c.querySelector<HTMLButtonElement>('[data-testid="combined-add"]');
    if (add?.checkVisibility()) await expect(add).toBeDisabled();
  },
};

export const LimitBar: Story = {
  name: "한도 막대 = 물건 값 / 한도 · 값을 바꿔도 카드 높이 같음",
  play: async ({ canvasElement: c }) => {
    await enter(c, "180", "");
    await expect(byId(c, "calc-limit-bar").textContent).toContain("한도");
    await expect(Number(byId(c, "calc-limit-bar").dataset.ratio)).toBeCloseTo(0.9, 2);
    const fillBar = byId(await openResult(), "calc-limit-fill");
    // 채움이 늘어나는 전환은 끝으로 보냄
    await waitFor(() => {
      fillBar.getAnimations().forEach((a) => a.finish());
      return expect(Math.abs(rect(fillBar).width / rect(fillBar.parentElement!).width - 0.9)).toBeLessThan(0.02);
    });
    await closeResult();
    const height = rect(byId(c, "calc-result")).height;
    for (const [price, over] of [["201", true], ["0", false]] as const) {
      await enter(c, price, "");
      if (over) await expect(Number(byId(c, "calc-limit-bar").dataset.ratio)).toBeGreaterThanOrEqual(1);
      await expect(Math.abs(rect(byId(c, "calc-result")).height - height)).toBeLessThan(1);
    }
  },
};

export const ImportCountUp: Story = {
  name: "수입물가 카운트업 — 끝 글자 = 최종 값",
  beforeEach: allowMotion,
  play: async ({ canvasElement: c }) => {
    await withClock(async (clock) => {
      const counts = () => [...byId(c, "import-price-section").querySelectorAll<HTMLElement>('[data-testid="import-kpi"] [data-testid="count-up"]')];
      await expect(counts().length).toBeGreaterThan(0);
      counts()[0].scrollIntoView({ block: "center" });
      await clock.paint();
      await clock.advance(2000, undefined, 32);
      for (const el of counts()) await expect(el.textContent).toBe(el.dataset.final);
    });
    // 나타나기 전환(브라우저 애니메이션)은 가짜 시계로 흐르지 않음 — 끝낸 뒤 접근성(대비) 검사를 받음 (작업 0514)
    await finishAnimations();
  },
};

export const CustomsBoard: Story = {
  name: "이번 주 과세환율 — 관세청 값은 글자판 · 은행 값",
  play: async ({ canvasElement: c }) => {
    const section = byId(c, "customs-section");
    await expect(section.textContent).toContain("이번 주 과세환율");
    const board = byId(byId(section, "customs-board"), "flap-board");
    await expect(board).toHaveAttribute("role", "img");
    const label = board.getAttribute("aria-label")!;
    await expect(label).toMatch(/관세청 과세환율 [\d,.]+원/);
    await expect(board.textContent!.replace(/\s+/g, "")).toBe(label.replace(/^.*과세환율\s*/, "").replace(/원$/, ""));
    await expect(section.textContent).toContain("관세청");
    await expect(section.textContent).toMatch(/은행/);
  },
};

// 최소 폭 270 · 넓은 글꼴 — 결과 카드의 글이 하나도 잘리지 않음
function wideFont() {
  const style = document.head.appendChild(Object.assign(document.createElement("style"), { textContent: '*{font-family:"Arial Black","Verdana",sans-serif !important;letter-spacing:0.02em !important}' }));
  return () => style.remove();
}
async function whole(card: HTMLElement) {
  await expect(within(card).getByText("예상 금액입니다 · 세금은 통관 때 확정", { ignore: HIDDEN })).toBeVisible();
  const box = rect(card);
  const vw = document.documentElement.clientWidth;
  const out = [...card.querySelectorAll('[data-testid="rolling-number"], p, dt, dd')]
    .filter((e) => e.checkVisibility() && rect(e).width > 1 && !e.closest('[aria-hidden="true"]'))
    .filter((e) => rect(e).left < box.left - 1 || rect(e).right > Math.min(box.right, vw) + 1 || rect(e).bottom > box.bottom + 1)
    .map((e) => `${e.tagName} ${e.getAttribute("data-slot") ?? e.textContent!.trim().slice(0, 20)}`);
  const sizes = [...card.querySelectorAll('[data-testid="rolling-number"]')].map((n) => ({ slot: n.getAttribute("data-slot") ?? "", px: Math.min(...[n, ...n.querySelectorAll("*")].map((e) => parseFloat(getComputedStyle(e).fontSize))) }));
  await expect(box.left).toBeGreaterThanOrEqual(0);
  await expect(box.right).toBeLessThanOrEqual(vw);
  await expect(card.scrollHeight - card.clientHeight).toBeLessThanOrEqual(1);
  await expect(out).toEqual([]);
  await expect(sizes.map((s) => s.slot)).toEqual(expect.arrayContaining(["big", "total"]));
  await expect(sizes.filter((s) => s.px < 12)).toEqual([]);
}

export const Longest270: Story = {
  name: "270 넓은 글꼴 · 가장 큰 금액",
  globals: at(270),
  beforeEach: wideFont,
  play: async ({ canvasElement: c }) => {
    // 잘림만 보므로 한 글자씩 치지 않고 값을 한 번에 넣음 — 270 은 글자마다 다시 그리는 시간이 길어 CI 에서 시간 초과 (작업 0514)
    await userEvent.selectOptions(c.querySelector<HTMLSelectElement>("#currency")!, "USD");
    await fireEvent.input(c.querySelector("#price")!, { target: { value: "9999999999" } });
    await fireEvent.input(c.querySelector("#duty")!, { target: { value: "100" } });
    // 숫자 굴림이 끝날 때까지 다시 확인 — waitFor 는 DOM 이 바뀔 때마다 무거운 검사를 반복해 CI 에서 시간 초과, 일정 간격으로만 (작업 0552)
    let last: unknown = new Error("굴림이 끝나지 않음");
    const card = await openResult();
    for (let i = 0; i < 40; i++) {
      // 남은 움직임은 끝으로 보냄 — 띠 수백 줄이 움직이는 동안 CI 에서 화면이 무거워짐 (작업 0552)
      (card.getAnimations({ subtree: true }) as Animation[]).forEach((a) => a.finish());
      try {
        await whole(card);
        last = null;
        break;
      } catch (e) {
        last = e;
        await new Promise((r) => setTimeout(r, 200));
      }
    }
    if (last) throw last;
  },
};

export const Combined270: Story = {
  name: "270 넓은 글꼴 · 합산 가장 긴 경우",
  globals: at(270),
  beforeEach: wideFont,
  render: () => <Calc rates={[rate("IDR", 100, 8.7)]} />,
  play: async ({ canvasElement: c }) => {
    await userEvent.selectOptions(c.querySelector<HTMLSelectElement>("#currency")!, "IDR");
    await fill(c, "#price", "2000000.55");
    await setDuty(c, "100");
    for (let i = 0; i < 4; i++) await addItem(c, "2000000.55");
    const card = await openResult();
    await expect(card.querySelector('[data-testid="combined-sentence"]')).toBeVisible();
    await whole(card);
  },
};

// 폭에 따라 배치가 달라지는 곳은 경계 폭 스토리를 따로 둠 — 실행기가 폭을 돌지 않음 (작업 0513)
export const BigNumber1280: Story = { ...BigNumber, name: "큰 숫자 = 합계 · 합계를 못 구하면 물건 값 · 그때만 안내 줄 · 1280", globals: at(1280) };
export const Combined1280: Story = { ...Combined, name: "$180 + $60 → 합계 문장은 결과 카드 안 막대 아래 · 1280", globals: at(1280) };
export const LimitBar1280: Story = { ...LimitBar, name: "한도 막대 = 물건 값 / 한도 · 값을 바꿔도 카드 높이 같음 · 1280", globals: at(1280) };
