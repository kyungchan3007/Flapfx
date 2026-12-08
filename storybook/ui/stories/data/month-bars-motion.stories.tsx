// 12달 막대 등장 움직임 — e2e home-bars · axis-clear(홈 12달 막대) 에서 옮김 (작업 0510 · 멈춘 시계)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type MonthBar, MonthBars } from "@hav/ui/data/month-bars";
import { expect } from "storybook/test";
import { allowMotion, withClock } from "../_play/clock";

const bars: MonthBar[] = Array.from({ length: 12 }, (_, i) => ({ month: i + 1, tone: i === 4 ? "high" : i === 10 ? "low" : "mid", rel: i === 4 ? 1 : i === 10 ? 0.4 : 0.7 }));
const ticks = [{ f: 0, t: "100" }, { f: 0.5, t: "115" }, { f: 1, t: "130" }];
const chart = <MonthBars aria="월별 항공료 지수" ticks={ticks} highText="가장 비싼 달" lowText="가장 저렴한 달" bars={bars} />;

const meta = { title: "범용/data/MonthBars 움직임", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj;

const below = () => <div style={{ paddingTop: "calc(100vh + 40px)", paddingBottom: "100vh" }}>{chart}</div>;
const root = () => document.querySelector<SVGSVGElement>('[data-testid="year-bars"]')!;
const all = (s: string) => [...root().querySelectorAll<SVGElement>(s)];
const rv = (el: Element) => Number(el.getAttribute("data-reveal"));
const frame = () => ({
  grid: rv(all('[data-testid="chart-grid"]')[0]),
  bars: all('[data-testid="year-bar"]').map(rv),
  // 높음 말풍선이 앞
  tags: ["high", "low"].map((k) => rv(all(`[data-testid="year-tag"][data-kind="${k}"]`)[0])),
});
type Frame = ReturnType<typeof frame>;
const isFinal = (f: Frame) => f.grid >= 0.999 && f.bars.length === 12 && f.bars.every((b) => b >= 0.999) && f.tags.every((v) => v >= 0.999);
const show = () => root().scrollIntoView({ block: "center" });

/** 눈금 글자의 실제 투명도(그림 뿌리까지 곱) · 색 */
const axisClear = async () => {
  const texts = all('[data-testid="chart-axis"] text');
  await expect(texts.length).toBeGreaterThan(2);
  for (const t of texts) {
    let o = 1;
    for (let e: Element | null = t; e && e !== root().parentElement; e = e.parentElement) o *= Number(getComputedStyle(e).opacity);
    await expect([t.textContent, o >= 0.999]).toEqual([t.textContent, true]);
    await expect(getComputedStyle(t).fill).not.toMatch(/rgba\(.*,\s*0(\.\d+)?\)$/);
  }
};

export const Order: Story = {
  name: "들어오기 전 idle · 눈금 → 1월부터 차례로 → 말풍선(높음 먼저) · 5초 안 · 한 번만 · 눈금 글자 또렷",
  beforeEach: allowMotion,
  render: below,
  play: () => withClock(async (clock) => {
    await clock.paint();
    await clock.advance(1500);
    await expect(root()).toHaveAttribute("data-state", "idle");
    await expect(frame().bars).toEqual(Array(12).fill(0));
    await expect(frame().tags).toEqual([0, 0]);

    show();
    await clock.paint();
    await expect(root()).toHaveAttribute("data-state", "playing");
    const frames: (Frame & { t: number })[] = [];
    await clock.advance(5500, (t) => void frames.push({ t, ...frame() }), 32);
    await expect(root()).toHaveAttribute("data-state", "done");

    const first = (f: (x: Frame) => number) => frames.find((x) => f(x) > 0.05)?.t ?? Number.NaN;
    const grid = first((x) => x.grid);
    const starts = Array.from({ length: 12 }, (_, i) => first((x) => x.bars[i]));
    await expect(grid).toBeLessThanOrEqual(starts[0]);
    for (let i = 1; i < 12; i++) await expect(starts[i]).toBeGreaterThanOrEqual(starts[i - 1]);
    await expect(starts[11] - starts[0]).toBeGreaterThan(300);
    await expect(frames.some((x) => x.bars[0] > 0.2 && x.bars[0] < 0.8)).toBe(true);
    const grown = frames.find((x) => x.bars.every((b) => b >= 0.9))!.t;
    const tags = [first((x) => x.tags[0]), first((x) => x.tags[1])];
    await expect(tags[0]).toBeGreaterThanOrEqual(grown - 250);
    await expect(tags[1]).toBeGreaterThanOrEqual(tags[0]);
    await expect(frames.find(isFinal)!.t - grid).toBeLessThanOrEqual(5000);
    await axisClear();

    // 위로 올라갔다 다시 와도 다시 자라지 않음
    window.scrollTo(0, 0);
    await clock.paint();
    show();
    await clock.paint();
    const again: Frame[] = [];
    await clock.advance(1500, () => void again.push(frame()), 32);
    await expect(again.every(isFinal)).toBe(true);
  }),
};

export const Reduced: Story = {
  name: "움직임 줄이기 — 처음부터 최종 모양",
  render: below,
  play: () => withClock(async (clock) => {
    await clock.paint();
    await expect(root()).toHaveAttribute("data-state", "done");
    show();
    await clock.paint();
    const frames: Frame[] = [];
    await clock.advance(800, () => void frames.push(frame()), 32);
    await expect(frames.every(isFinal)).toBe(true);
    await axisClear();
  }),
};

// 폭에 따라 배치가 달라지는 곳은 경계 폭 스토리를 따로 둠 — 실행기가 폭을 돌지 않음 (작업 0513)
export const Order1280: Story = { ...Order, name: "들어오기 전 idle · 눈금 → 1월부터 차례로 → 말풍선(높음 먼저) · 5초 안 · 한 번만 · 눈금 글자 또렷 · 1280", globals: { viewport: { value: "w1280", isRotated: false } } };
