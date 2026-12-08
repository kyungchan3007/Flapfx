// 고른 통화 칩의 밀림 · 시트 · 270 폭 — e2e currency-chips · currency-chips-mobile 에서 옮김 (작업 0510)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { commitPick } from "@/features/currencies/chips/use-recent-currencies";
import { recentMarkScript } from "@/features/currencies/chips/recent-chips";
import { codes } from "../_fixtures/currencies";
import { withClock } from "../../../ui/stories/_play/clock";
import { fullMotion } from "../_play/motion";
import { byId, overflowX, rect } from "../_play/page";
import { at } from "../_play/viewport";
import { CurrencyPage, onPath } from "./page";

const FIVE = ["JPY", "USD", "EUR", "THB", "GBP"];
const NEW = codes.find((c) => !FIVE.includes(c))!;
const errors: string[] = [];

const meta = {
  title: "운영/currencies/칩 · 밀림",
  parameters: { layout: "fullscreen" },
  globals: at(1280),
  beforeEach: onPath("/currencies/JPY", FIVE),
  render: () => <CurrencyPage code="JPY" />,
} satisfies Meta;
export default meta;

type Story = StoryObj;

const doc = () => document.body;
const chips = () => [...document.querySelectorAll<HTMLElement>('[data-testid="chip"]')];
const chip = (code: string) => chips().find((c) => c.dataset.code === code);
const rowCodes = () =>
  chips()
    .filter((c) => c.dataset.leaving !== "true")
    .sort((a, b) => rect(a).x - rect(b).x)
    .map((c) => c.dataset.code);
const ready = () => waitFor(() => expect(byId(doc(), "currency-chips")).toBeVisible());
const opacityOf = (el: Element) => {
  let o = 1;
  for (let n: Element | null = el; n && n !== document.body; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity);
  return o;
};
const chipMotions = () => chips().flatMap((c) => c.closest("li")!.getAnimations());

export const Push: Story = {
  name: "밀림 — 새 칩이 맨 앞 · 나머지는 미끄러지고 · 맨 끝 칩이 오른쪽으로 빠짐",
  beforeEach: () => {
    const motionBack = fullMotion();
    const pathBack = onPath("/currencies/JPY", FIVE)();
    return () => {
      pathBack();
      motionBack();
    };
  },
  play: async () => {
    await ready();
    await expect(rowCodes()).toEqual(FIVE);
    await expect(document.querySelector('[data-testid="chip-more"]')).toBeNull();
    const old = { jpy: rect(chip("JPY")!).x, gbp: rect(chip("GBP")!).x };
    await withClock(async (clock) => {
      commitPick(codes, "JPY", NEW);
      await clock.tick(0);
      await expect(chip("GBP")).toHaveAttribute("data-leaving", "true");
      const motions = chipMotions();
      motions.forEach((a) => a.pause());
      const seek = (ms: number) => motions.forEach((a) => (a.currentTime = ms));
      // 남은 칩(JPY)은 옛 자리 → 새 자리로: 거꾸로 가지 않고 중간 자리를 지남
      const xs = [0, 60, 120, 200, 300, 419].map((ms) => (seek(ms), rect(chip("JPY")!).x));
      await expect(Math.abs(xs[0] - old.jpy)).toBeLessThanOrEqual(2);
      await expect(xs.at(-1)!).toBeGreaterThan(old.jpy + 20);
      for (let i = 1; i < xs.length; i++) await expect(xs[i]).toBeGreaterThanOrEqual(xs[i - 1] - 1.5);
      await expect(xs.filter((x) => x > old.jpy + 2 && x < xs.at(-1)! - 2).length).toBeGreaterThanOrEqual(3);
      await expect(rowCodes()).toEqual([NEW, "JPY", "USD", "EUR", "THB"]);
      // 맨 끝 칩(GBP)은 오른쪽으로 빠지며 흐려짐
      seek(300);
      await expect(rect(chip("GBP")!).x).toBeGreaterThan(old.gbp + 10);
      await expect(opacityOf(chip("GBP")!)).toBeLessThan(0.7);
      // 0.42초 뒤 줄에서 없어짐 · 더보기 +1
      await clock.advance(480);
      await expect(chip("GBP")).toBeUndefined();
      await expect(byId(doc(), "chip-more")).toHaveTextContent("더보기 +1");
      motions.forEach((a) => a.finish());
    });
  },
};

export const PushReduced: Story = {
  name: "움직임 줄이기 — 빠지는 칩 없이 바로 최종 자리",
  play: async () => {
    await ready();
    const seen: string[] = [];
    const watch = new MutationObserver(() => chips().forEach((c) => c.dataset.leaving === "true" && seen.push(c.dataset.code!)));
    watch.observe(doc(), { subtree: true, childList: true, attributes: true });
    commitPick(codes, "JPY", NEW);
    await waitFor(() => expect(rowCodes()).toEqual([NEW, "JPY", "USD", "EUR", "THB"]));
    watch.disconnect();
    await expect(seen).toEqual([]);
    await expect(chipMotions()).toEqual([]);
  },
};

export const BrokenStore: Story = {
  name: "저장이 깨져도 칩 줄이 숨지 않음 — 기본 칩",
  beforeEach: () => {
    errors.length = 0;
    const original = console.error;
    console.error = (...args: unknown[]) => {
      errors.push(args.map(String).join(" "));
      original(...args);
    };
    const pathBack = onPath("/currencies/JPY")();
    localStorage.setItem("flapfx:recent-currencies", "{not json");
    new Function(recentMarkScript())();
    return () => {
      console.error = original;
      document.documentElement.removeAttribute("data-recent-chips");
      pathBack();
    };
  },
  play: async () => {
    await ready();
    await expect(document.documentElement).toHaveAttribute("data-recent-chips");
    await expect(byId(doc(), "currency-chips")).toHaveAttribute("data-ready");
    await expect(getComputedStyle(byId(doc(), "currency-chips")).visibility).toBe("visible");
    await expect(rowCodes()).toEqual(["JPY", "USD", "EUR", "THB"]);
    await expect(errors).toEqual([]);
  },
};

export const SheetReduced: Story = {
  name: "움직임 줄이기 — 더보기 시트는 열자마자 화면 아래",
  globals: at(390),
  // 저장값은 렌더 전에 정함 — play 안에서 바꾸면 그려진 칩 줄과 어긋날 수 있음 (작업 0513)
  beforeEach: onPath("/currencies/JPY", codes.slice(0, 5)),
  play: async () => {
    await ready();
    await userEvent.click(await waitFor(() => byId(doc(), "chip-more")));
    const sheet = await waitFor(() => byId(doc(), "chip-sheet"), { timeout: 5000 });
    await expect(rect(sheet).bottom).toBeGreaterThanOrEqual(window.innerHeight - 1);
    const moving = document.getAnimations().filter((a) => Number(a.effect?.getComputedTiming().activeDuration ?? 0) > 1);
    await expect(moving).toEqual([]);
    await userEvent.keyboard("{Escape}");
  },
};

export const Narrow: Story = {
  name: "270 · 저장 2개 — 칩 줄 안에 듦 · 보이는 칩 + 숨은 수 = 2",
  globals: at(270),
  beforeEach: onPath(`/currencies/${codes[0]}`, codes.slice(0, 2)),
  render: () => <CurrencyPage code={codes[0]} />,
  play: async () => {
    await ready();
    await document.fonts.ready;
    await waitFor(async () => {
      const nav = byId(doc(), "currency-chips");
      const ul = nav.querySelector("ul")!;
      const shown = rowCodes().length;
      await expect(shown).toBeGreaterThanOrEqual(1);
      await expect(ul.scrollWidth).toBeLessThanOrEqual(ul.clientWidth + 1);
      await expect(overflowX()).toBeLessThanOrEqual(0);
      for (const el of nav.querySelectorAll('[data-testid="chip"], [data-testid="chip-more"]')) await expect(rect(el).right).toBeLessThanOrEqual(rect(nav).right + 0.5);
      const more = nav.querySelector('[data-testid="chip-more"]');
      if (shown === 2) await expect(more).toBeNull();
      else await expect(more).toHaveTextContent(`더보기 +${2 - shown}`);
    });
  },
};
