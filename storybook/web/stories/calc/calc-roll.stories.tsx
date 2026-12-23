// 직구 숫자 굴러가기 — e2e calc-roll 에서 옮김 (작업 0510) · 띠 움직임은 멈춰 놓고 원하는 시각으로 옮겨 봄(실제 시간을 기다리지 않음)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, waitFor } from "storybook/test";
import { frames } from "../../../ui/stories/_play/clock";
import { reducedMedia } from "../_play/motion";
import { byId, overflowX, rect } from "../_play/page";
import { stripDigit, stripsAreOneNode } from "../_play/roll";
import { at, pixel } from "../_play/viewport";
import { Calc, closeResult, openResult, slot } from "./calc";

const meta = { title: "운영/calc/숫자 굴림", parameters: { layout: "fullscreen" }, globals: at(1280), // 휴대폰은 본문 카드가 접힘 (작업 0643)
  render: () => <Calc />, beforeEach: () => motion(false)() } satisfies Meta;
export default meta;
type Story = StoryObj;

const SLOTS = ["big", "usd", "price", "taxable", "duty", "vat", "total"] as const;
const en = (n: number) => n.toLocaleString("en-US");
const roots = (c: Element) => SLOTS.map((s) => [s, slot(c, s)] as const).filter((x): x is readonly [(typeof SLOTS)[number], HTMLElement] => !!x[1]);
const value = (c: Element, s: string) => Number(slot(c, s)!.dataset.value);
const cells = (el: Element, kind = "digit") => [...el.querySelectorAll<HTMLElement>(`[data-testid="roll-cell"][data-kind="${kind}"]`)].filter((x) => x.getBoundingClientRect().width >= 0.5);
const strip = (cell: Element) => cell.querySelector<HTMLElement>('[data-testid="roll-strip"]');
const moving = (el: Element) => el.querySelectorAll('[data-moving="true"]').length;
const anims = (el: Element) => [...el.querySelectorAll('[data-testid="roll-strip"]')].flatMap((s) => s.getAnimations());
/** vitest 의 "움직임 줄이기" CSS 가 띠에 찰나의 전환을 걸지 않게 — 부품이 건 움직임만 남김 */
function noTransition() {
  const style = document.head.appendChild(Object.assign(document.createElement("style"), { textContent: 'html [data-testid="roll-strip"]{transition:none !important}' }));
  return () => style.remove();
}
const motion = (reduce: boolean) => () => {
  const back = [reducedMedia(reduce), noTransition()];
  return () => back.forEach((f) => f());
};
const set = async (c: Element, selector: string, v: string) => {
  const el = c.querySelector(selector)!;
  await fireEvent[el.tagName === "SELECT" ? "change" : "input"](el, { target: { value: v } });
};
const price = (c: Element, v: string) => set(c, "#price", v);
const hold = (el: Element) => anims(el).forEach((a) => a.pause());

/** 보이는 숫자 — 칸 가운데에 걸린 띠 숫자로 읽음 */
const visible = (el: Element) =>
  [...el.querySelectorAll<HTMLElement>('[data-testid="roll-cell"]')]
    .filter((x) => x.getBoundingClientRect().width >= 0.5)
    .map((cell) => {
      if (cell.dataset.kind === "comma") return ",";
      return stripDigit(cell);
    })
    .join("");

/** 남은 움직임을 끝으로 보내고, 자리마다 최종 값과 정확히 같은지 */
async function settle(c: HTMLElement) {
  const card = byId(c, "calc-result");
  const rolling = () => card.querySelectorAll('[data-testid="rolling-number"][data-state="rolling"]').length;
  // waitFor 는 DOM 이 바뀔 때마다 다시 확인해, 큰 금액(띠 65개)에서 CI 시간 초과 — 프레임마다 한 번만 확인 (작업 0514)
  for (let i = 0; i < 120; i++) {
    anims(card).forEach((a) => a.finish());
    await frames();
    if (!rolling() && !anims(card).length) break;
  }
  await waitFor(async () => {
    await expect(rolling()).toBe(0);
    for (const [name, el] of roots(c)) {
      const n = Number(el.dataset.value);
      const [pre, unit] = name === "usd" ? ["$", ""] : ["", "원"];
      await expect([name, visible(el)]).toEqual([name, en(n)]);
      await expect([name, el.dataset.final]).toEqual([name, `${pre}${en(n)}${unit}`]);
      await expect(el.querySelector('[data-testid="roll-sr"]')!.textContent).toBe(el.dataset.final);
      await expect([...el.querySelectorAll('[data-testid="roll-suffix"]')].map((x) => x.textContent)).toEqual(unit ? [unit] : []);
      await expect([...el.querySelectorAll('[data-testid="roll-prefix"]')].map((x) => x.textContent)).toEqual(pre ? [pre] : []);
      await expect([moving(el), anims(el).length]).toEqual([0, 0]);
    }
  });
}
async function start(c: HTMLElement, duty = "") {
  await set(c, "#currency", "USD");
  await set(c, "#shipping", "");
  await set(c, "#duty", duty);
  await price(c, "100");
  await settle(c);
}

export const First: Story = {
  name: "처음 화면 — 굴러가지 않고 그대로 · 서로 같은 값",
  play: async ({ canvasElement: c }) => {
    for (const s of ["big", "usd", "price", "total"]) await expect(slot(c, s)).not.toBeNull();
    for (let i = 0; i < 3; i++) {
      await expect([moving(byId(c, "calc-result")), anims(byId(c, "calc-result")).length]).toEqual([0, 0]);
      await new Promise((r) => requestAnimationFrame(r));
    }
    await settle(c);
    await expect(value(c, "big")).toBe(value(c, "price"));
    await expect(value(c, "usd")).toBe(Math.round(value(c, "usd")));
  },
};

export const OneNode: Story = {
  name: "띠는 칸마다 요소 하나 — 안에 줄 요소 · 글자 없음 (작업 0555)",
  play: async ({ canvasElement: c }) => {
    await start(c);
    const card = byId(c, "calc-result");
    const one = stripsAreOneNode(card);
    await expect(one.strips).toBeGreaterThan(0);
    await expect(one.withChildren).toBe(0);
    // 값을 바꿔 굴리는 중에도 그대로
    await price(c, "300");
    await expect(stripsAreOneNode(card).withChildren).toBe(0);
    await settle(c);
  },
};

export const Rolling: Story = {
  name: "값을 바꾸면 굴러감 — 도중에도 읽기용 글은 최종 값 · 쉼표 · 원은 그대로",
  play: async ({ canvasElement: c }) => {
    await start(c);
    const before = value(c, "big");
    await price(c, "300");
    const big = slot(c, "big")!;
    await waitFor(() => expect(moving(big)).toBeGreaterThan(0));
    hold(byId(c, "calc-result"));
    await expect(big.dataset.state).toBe("rolling");
    await expect(anims(big).length).toBeGreaterThan(0);
    const target = value(c, "big");
    await expect(target).not.toBe(before);
    await expect(big.dataset.final).toBe(`${en(target)}원`);
    await expect(big.querySelector('[data-testid="roll-sr"]')!.textContent).toBe(big.dataset.final);
    await settle(c);
    await expect(value(c, "big")).toBe(value(c, "price"));
    await expect(Math.abs(value(c, "big") - before * 3)).toBeLessThanOrEqual(3);

    await price(c, "5000");
    await waitFor(() => expect(moving(big)).toBeGreaterThan(0));
    hold(byId(c, "calc-result"));
    const commas = cells(big, "comma");
    const suffix = [...big.querySelectorAll('[data-testid="roll-suffix"]')];
    await expect(commas.length).toBeGreaterThan(0);
    await expect(suffix).toHaveLength(1);
    for (const el of [...commas, ...suffix]) await expect([!!strip(el), el.getAnimations({ subtree: true }).length, el.getAttribute("data-moving")]).toEqual([false, 0, null]);
    await expect(suffix[0].closest('[data-testid="roll-cell"]')).toBeNull();
    await expect(cells(big).filter((x) => x.dataset.moving === "true").length).toBeGreaterThan(0);
    await settle(c);
  },
};

export const Sequence: Story = {
  name: "자리 수가 달라져도 · 이어 입력해도 최종 값 정확",
  play: async ({ canvasElement: c }) => {
    await start(c);
    const base = value(c, "big") / 100;
    for (const p of ["5", "250", "180000", "7", "9999999"]) {
      await price(c, p);
      await settle(c);
      await expect(Math.abs(value(c, "big") - Number(p) * base)).toBeLessThanOrEqual(Number(p) * 0.01 + 2);
      await expect(value(c, "big")).toBe(value(c, "price"));
    }
    for (const p of ["300", "450", "120"]) await price(c, p);
    await settle(c);
    await expect(Math.abs(value(c, "big") - 120 * base)).toBeLessThanOrEqual(2);
  },
};

export const Continue: Story = {
  name: "움직이는 중에 새 값 — 지금 위치에서 이어 감(되감기 없음)",
  play: async ({ canvasElement: c }) => {
    await start(c);
    const big = slot(c, "big")!;
    const ones = () => {
      const cell = cells(big).at(-1)!;
      const m = new DOMMatrix(getComputedStyle(strip(cell)!).transform).m42;
      return (((-m / cell.getBoundingClientRect().height) % 10) + 10) % 10;
    };
    // 한 프레임(16ms)씩 앞으로 — 이어 가는 칸은 제 시각에서, 새로 건 칸은 0 에서. 끝에 닿으면 finish 로 마무리
    const step = () =>
      anims(big).forEach((a) => {
        const next = Number(a.currentTime) + 16;
        if (next >= Number(a.effect!.getComputedTiming().endTime)) a.finish();
        else a.currentTime = next;
      });
    await price(c, "377");
    await waitFor(() => expect(moving(big)).toBeGreaterThan(0));
    hold(big);
    anims(big).forEach((a) => (a.currentTime = 0));
    const pos: number[] = [ones()];
    for (let t = 16; t <= 260; t += 16) {
      step();
      pos.push(ones());
    }
    const first = value(c, "big");
    await price(c, "123");
    await waitFor(() => expect(value(c, "big")).not.toBe(first));
    hold(big);
    pos.push(ones());
    await expect(anims(big).length).toBeGreaterThan(0);
    for (let t = 0; t < 2200; t += 16) {
      step();
      pos.push(ones());
    }
    await expect(pos.length).toBeGreaterThan(40);
    const jumps = pos.slice(1).map((p, i) => Math.abs(((((p - pos[i] + 5) % 10) + 10) % 10) - 5));
    const worst = Math.max(...jumps);
    const i = jumps.indexOf(worst);
    await expect(worst, `${i}/${jumps.length} ${pos.slice(Math.max(0, i - 3), i + 4).map((p) => p.toFixed(2))}`).toBeLessThan(1.5);
    await settle(c);
  },
};

export const EveryDigit: Story = {
  name: "숫자가 바뀐 자리는 빠짐없이 굴러감",
  play: async ({ canvasElement: c }) => {
    await start(c);
    const big = slot(c, "big")!;
    const places = () => cells(big).reverse().map((x) => x.dataset.digit);
    for (const [from, to] of [["100", "377"], ["377", "123"], ["123", "250"]]) {
      await price(c, from);
      await settle(c);
      const old = places();
      await price(c, to);
      await waitFor(() => expect(moving(big)).toBeGreaterThan(0));
      hold(big);
      const now = places();
      await expect(now).toHaveLength(old.length);
      const list = cells(big).reverse();
      for (const [i, d] of now.entries()) if (d !== old[i]) await expect([from, to, i, list[i].dataset.moving === "true" || strip(list[i])!.getAnimations().length > 0]).toEqual([from, to, i, true]);
      await settle(c);
    }
  },
};

export const Reduced: Story = {
  name: "움직임 줄이기 — 굴러가지 않고 바로 최종 값",
  beforeEach: () => motion(true)(),
  play: async ({ canvasElement: c }) => {
    await start(c);
    const big = slot(c, "big")!;
    const before = value(c, "big");
    await price(c, "300");
    await waitFor(() => expect(value(c, "big")).not.toBe(before));
    for (let i = 0; i < 3; i++) {
      await expect([moving(big), anims(big).length, big.dataset.state ?? "idle"]).toEqual([0, 0, "idle"]);
      await new Promise((r) => requestAnimationFrame(r));
    }
    await expect(visible(big)).toBe(en(value(c, "big")));
  },
};

export const ScreenReader: Story = {
  name: "화면 읽기 — 최종 값 글 한 번 · 나머지는 aria-hidden (굴러가는 도중)",
  play: async ({ canvasElement: c }) => {
    await start(c);
    await price(c, "350");
    await waitFor(() => expect(moving(slot(c, "big")!)).toBeGreaterThan(0));
    hold(byId(c, "calc-result"));
    for (const [name, el] of roots(c)) {
      const leaks: string[] = [];
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        const p = n.parentElement!;
        const hidden = p.closest('[aria-hidden="true"]');
        if (n.textContent!.trim() && !p.closest('[data-testid="roll-sr"]') && !(hidden && el.contains(hidden))) leaks.push(n.textContent!.trim());
      }
      await expect([name, el.querySelectorAll('[data-testid="roll-sr"]').length, leaks]).toEqual([name, 1, []]);
    }
    await settle(c);
  },
};

// 아주 큰 값 · 작은 값 · 세금 붙음 — 금액이 카드 안 한 줄 · 가로 넘침 없음 · 카드 높이 그대로
const inside: Story["play"] = async ({ canvasElement: c }) => {
  await set(c, "#currency", "USD");
  await set(c, "#shipping", "10");
  await set(c, "#duty", "13");
  const heights: Record<string, number> = {};
  for (const p of ["8", "300", "9999999"]) {
    await price(c, p);
    await settle(c);
    const card = rect(byId(c, "calc-result"));
    heights[p] = card.height;
    for (const [name, el] of roots(c)) {
      const b = rect(el);
      await expect([p, name, b.left >= card.left - 1 && b.right <= card.right + 1]).toEqual([p, name, true]);
      await expect(b.height).toBeLessThanOrEqual(rect(el.querySelector('[data-testid="roll-cell"]')!).height * 1.5);
    }
    await expect(overflowX()).toBeLessThanOrEqual(1);
  }
  await expect(Math.abs(heights["8"] - heights["9999999"])).toBeLessThanOrEqual(1);
};
export const InsideWide: Story = { name: "넓은 화면 · 금액이 카드 안", globals: at(1280), play: inside };
// 휴대폰은 결과가 시트 안 · 시트가 열린 동안 값이 바뀌지 않으므로 높이 비교는 없음 (작업 0643)
export const InsidePhone: Story = {
  name: "휴대폰 · 결과 시트의 금액이 카드 안",
  ...pixel,
  play: async ({ canvasElement: c }) => {
    await set(c, "#currency", "USD");
    await set(c, "#shipping", "10");
    await set(c, "#duty", "13");
    for (const p of ["8", "300", "9999999"]) {
      await price(c, p);
      const sheet = await openResult();
      const card = rect(sheet);
      const numbers = [...sheet.querySelectorAll<HTMLElement>('[data-testid="rolling-number"]')];
      await expect(numbers.length).toBeGreaterThan(2);
      for (const el of numbers) {
        const b = rect(el);
        await expect([p, el.dataset.slot, b.left >= card.left - 1 && b.right <= card.right + 1]).toEqual([p, el.dataset.slot, true]);
      }
      await expect(overflowX()).toBeLessThanOrEqual(1);
      await closeResult();
      await new Promise((r) => setTimeout(r, 600)); // 닫는 움직임이 끝난 뒤 다시 누름
    }
  },
};
