// 직구 큰 제목 숫자 카운트업 — e2e headline-countup 직구에서 옮김 (작업 0510) · 멈춘 시계로 한 프레임씩 돌려 보이는 값을 읽음
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent } from "storybook/test";
import { allowMotion, type Clock, withClock } from "../../../ui/stories/_play/clock";
import { Calc } from "./calc";

const meta = { title: "운영/calc/제목 숫자", parameters: { layout: "fullscreen" }, render: () => <Calc /> } satisfies Meta;
export default meta;
type Story = StoryObj;

const title = (c: Element) => c.querySelector<HTMLElement>("#calc-title")!;
const text = (c: Element) => title(c).textContent!.replace(/\s+/g, " ").trim();
const emph = (c: Element) => title(c).querySelector('[data-testid="emph"]')?.textContent ?? "";
const amount = (c: Element) => Number(emph(c).replace(/[^\d]/g, ""));
const set = async (c: Element, selector: string, v: string) => {
  const el = c.querySelector(selector)!;
  await fireEvent[el.tagName === "SELECT" ? "change" : "input"](el, { target: { value: v } });
};
/** 카운트가 끝나고도 남을 시간 */
const DONE = 800;
async function put(c: Element, clock: Clock, price: string) {
  await set(c, "#price", price);
  await clock.advance(DONE);
  return amount(c);
}
async function start(c: Element, clock: Clock, price: string) {
  await set(c, "#currency", "USD");
  await set(c, "#duty", "8");
  return put(c, clock, price);
}
/** 값을 넣고 프레임마다 제목을 적음 */
async function record(c: Element, clock: Clock, price: string) {
  const frames: { value: number; emph: string; text: string }[] = [];
  const push = () => frames.push({ value: amount(c), emph: emph(c), text: text(c) });
  await set(c, "#price", price);
  push();
  await clock.advance(DONE, push);
  return frames;
}

export const Up: Story = {
  name: "값을 올리면 직전 금액에서 새 금액으로 · 나머지 문장은 그대로",
  beforeEach: () => allowMotion(),
  play: async ({ canvasElement: c }) =>
    withClock(async (clock) => {
      const a = await start(c, clock, "1000");
      await expect(a).toBeGreaterThan(0);
      const frames = await record(c, clock, "3000");
      const vals = frames.map((f) => f.value);
      const b = vals.at(-1)!;
      await expect(b).toBeGreaterThan(a);
      for (const f of frames) {
        await expect(f.emph).toMatch(/^\d{1,3}(,\d{3})*만$/);
        await expect(f.text).toMatch(/^세금 약 [\d,]+만 원이 붙습니다$/);
      }
      await expect(Math.min(...vals)).toBeGreaterThanOrEqual(a - 1);
      await expect(vals.some((v) => v > a + 1 && v < b - 1)).toBe(true);
      await expect(vals.some((v) => v < a + (b - a) * 0.5)).toBe(true);
      await expect(vals.every((v, i) => i === 0 || v >= vals[i - 1]! - 1)).toBe(true);
      await expect(await put(c, clock, "3000")).toBe(b);
    }),
};

export const Down: Story = {
  name: "값을 내려도 직전 금액에서 내려감",
  beforeEach: () => allowMotion(),
  play: async ({ canvasElement: c }) =>
    withClock(async (clock) => {
      const a = await start(c, clock, "3000");
      const vals = (await record(c, clock, "1000")).map((f) => f.value);
      const b = vals.at(-1)!;
      await expect(b).toBeLessThan(a);
      await expect(Math.max(...vals)).toBeLessThanOrEqual(a + 1);
      await expect(vals.some((v) => v < a - 1 && v > b + 1)).toBe(true);
    }),
};

export const Interrupted: Story = {
  name: "세는 도중 또 바꾸면 보이던 금액에서 이어 감 — 튀지 않고 끝은 새 금액",
  beforeEach: () => allowMotion(),
  play: async ({ canvasElement: c }) =>
    withClock(async (clock) => {
      const low = await start(c, clock, "1000");
      const high = await put(c, clock, "3000");
      const next = await put(c, clock, "1500");
      await put(c, clock, "1000");
      await set(c, "#price", "3000");
      for (let i = 0; i < 80 && amount(c) <= low + (high - low) * 0.5; i++) await clock.tick();
      const seen = amount(c);
      await expect(seen).toBeGreaterThan(low + (high - low) * 0.5);
      await expect(seen).toBeLessThanOrEqual(low + (high - low) * 0.8);
      const vals = [seen, ...(await record(c, clock, "1500")).map((f) => f.value)];
      await expect(vals.at(-1)).toBe(next);
      const jumps = vals.slice(1).map((v, i) => Math.abs(v - vals[i]!));
      await expect(Math.max(...jumps)).toBeLessThanOrEqual((high - low) * 0.25);
      await expect(vals.some((v) => v > next + 1 && v < seen - 1)).toBe(true);
      await expect(vals.every((v) => v >= next - 1 && v <= high + 1)).toBe(true);
    }),
};

export const NoNumber: Story = {
  name: "관세율을 비우면 숫자 없는 문장으로 바로 — 옛 금액이 줄어들지 않음",
  beforeEach: () => allowMotion(),
  play: async ({ canvasElement: c }) =>
    withClock(async (clock) => {
      await start(c, clock, "3000");
      await set(c, "#duty", "");
      const seen = [[text(c), emph(c)]];
      await clock.advance(DONE, () => seen.push([text(c), emph(c)]));
      for (const f of seen) await expect(f).toEqual(["관세율을 넣어 보세요", ""]);
    }),
};

export const Reduced: Story = {
  name: "움직임 줄이기 — 올려도 내려도 바로 최종 금액",
  play: async ({ canvasElement: c }) =>
    withClock(async (clock) => {
      const a = await start(c, clock, "1000");
      const up = (await record(c, clock, "3000")).map((f) => f.value);
      const b = up.at(-1)!;
      await expect(b).toBeGreaterThan(a);
      await expect(up.every((v) => v === a || v === b)).toBe(true);
      const down = (await record(c, clock, "1000")).map((f) => f.value);
      await expect(down.at(-1)).toBe(a);
      await expect(down.every((v) => v === a || v === b)).toBe(true);
    }),
};
