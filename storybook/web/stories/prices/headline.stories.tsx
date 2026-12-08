// 여행 물가 큰 제목 % 카운트업 · 밑줄 — e2e headline-countup 여행 물가에서 옮김 (작업 0510) · 나라는 시트가 보내는 PICK_EVENT 로 바꿈
import { PICK_EVENT } from "@hav/shared/travel";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { allRows } from "@/features/prices/bands/bands";
import { PricesHeader } from "@/features/prices/prices-header";
import { travelBands } from "@hav/shared/travel";
import { allowMotion, type Clock, withClock } from "../../../ui/stories/_play/clock";
import { levels } from "../_fixtures/prices";
import { cssMotion } from "../_play/motion";
import { onPrices } from "./page";

const rows = allRows(travelBands(levels).bands).map((r) => ({ country: r.country, name: r.name, relative: r.relative, year: r.year }));

const meta = {
  title: "운영/prices/제목 숫자",
  parameters: { layout: "fullscreen" },
  render: () => (
    <div data-surface="dark" className="bg-surface p-6">
      <PricesHeader rows={rows} title="일본은 한국보다 22% 저렴합니다" />
    </div>
  ),
  beforeEach: onPrices("/prices", { country: "JPN", city: "도쿄", budget: 0 }),
} satisfies Meta;
export default meta;
type Story = StoryObj;

const title = (c: Element) => c.querySelector<HTMLElement>("h1")!;
const text = (c: Element) => title(c).textContent!.replace(/\s+/g, " ").trim();
const emph = (c: Element) => title(c).querySelector<HTMLElement>('[data-testid="emph"]')!;
const pct = (s: string) => Number(/(\d+)%/.exec(s)![1]);
const skeleton = (s: string) => s.replace(/\d+%/, "#%");
/** 일본에서 시작해 차례로 — 앞뒤 나라의 % 와 문장이 모두 다름 */
const NEXT = [["VNM", "다낭"], ["CHE", "취리히"], ["THA", "방콕"], ["USA", "뉴욕"], ["IND", "델리"]] as const;

async function pick(c: Element, clock: Clock, [country, city]: readonly [string, string]) {
  const frames: { text: string; value: string; node: HTMLElement; animation: string }[] = [];
  const push = () => frames.push({ text: text(c), value: emph(c).textContent!, node: emph(c), animation: getComputedStyle(emph(c)).animationName });
  window.dispatchEvent(new CustomEvent(PICK_EVENT, { detail: { v: 1, country, city, budget: 0 } }));
  await clock.advance(800, push);
  return frames;
}
const picked = (c: Element) => waitFor(() => expect(c.querySelector('[data-testid="pick-trip-other"]')).not.toBeNull());

export const Change: Story = {
  name: "나라를 바꾸면 % 만 직전 값에서 새 값으로 · 이름과 말은 바로 · 밑줄이 다시 그어짐",
  beforeEach: [onPrices("/prices", { country: "JPN", city: "도쿄", budget: 0 }), () => allowMotion(), () => cssMotion()],
  play: async ({ canvasElement: c }) => {
    await picked(c);
    await withClock(async (clock) => {
      let big = 0;
      for (const to of NEXT) {
        const before = text(c);
        const old = emph(c);
        const frames = await pick(c, clock, to);
        const after = text(c);
        await expect(skeleton(after)).not.toBe(skeleton(before));
        const [a, b] = [pct(before), pct(after)];
        const [lo, hi] = [Math.min(a, b), Math.max(a, b)];
        const vals = frames.map((f) => Number(f.value.replace("%", "")));
        for (const f of frames) {
          await expect(f.value).toMatch(/^\d+%$/);
          await expect([skeleton(before), skeleton(after)]).toContain(skeleton(f.text));
        }
        await expect(vals.at(-1)).toBe(b);
        await expect(vals.every((v) => v >= lo && v <= hi)).toBe(true);
        const first = frames.find((f) => skeleton(f.text) === skeleton(after))!;
        await expect(first.node).not.toBe(old);
        await expect(first.animation).toBe("emph-sweep");
        if (hi - lo >= 4) {
          big++;
          await expect(vals.some((v) => v > lo && v < hi)).toBe(true);
          await expect(pct(first.text)).not.toBe(b);
        }
      }
      await expect(big).toBeGreaterThan(0);
    });
  },
};

export const FirstSweep: Story = {
  name: "처음 그려질 때 노란 밑줄 모션",
  beforeEach: [onPrices("/prices"), () => cssMotion()],
  play: async ({ canvasElement: c }) => {
    await expect(getComputedStyle(emph(c)).animationName).toBe("emph-sweep");
  },
};

export const Reduced: Story = {
  name: "움직임 줄이기 — 나라를 바꾸면 바로 최종 값",
  play: async ({ canvasElement: c }) => {
    await picked(c);
    await withClock(async (clock) => {
      for (const to of NEXT) {
        const a = pct(text(c));
        const vals = (await pick(c, clock, to)).map((f) => Number(f.value.replace("%", "")));
        const b = pct(text(c));
        await expect(vals.every((v) => v === a || v === b)).toBe(true);
        await expect(vals.at(-1)).toBe(b);
      }
    });
  },
};
