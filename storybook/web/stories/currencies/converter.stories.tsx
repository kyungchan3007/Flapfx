// 통화 상세 범위 카드 · 숫자 카운트업 · 계산 결과 글자판 — e2e currency-redesign 에서 옮김 (작업 0510)
//   카운트업은 멈춘 시계로 · 글자판 굴림은 멈춰 놓고 원하는 시각으로 옮겨 봄
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";
import { allowMotion, withClock } from "../../../ui/stories/_play/clock";
import { reducedMedia } from "../_play/motion";
import { byId, rect } from "../_play/page";
import { at } from "../_play/viewport";
import { CurrencyPage, onPath } from "./page";

const MOUNT = "story:mount-detail";
function Later() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const show = () => setOn(true);
    window.addEventListener(MOUNT, show);
    return () => window.removeEventListener(MOUNT, show);
  }, []);
  return on ? <CurrencyPage code="USD" /> : null;
}

/** vitest 의 "움직임 줄이기" CSS 가 띠에 찰나의 전환을 걸지 않게 — 부품이 건 움직임만 남김 */
function noTransition() {
  const style = document.head.appendChild(Object.assign(document.createElement("style"), { textContent: 'html [data-testid="roll-strip"]{transition:none !important}' }));
  return () => style.remove();
}
const motion = (reduce: boolean) => () => {
  const back = [reducedMedia(reduce), noTransition()];
  return () => back.forEach((f) => f());
};

const meta = {
  title: "운영/currencies/계산 글자판",
  parameters: { layout: "fullscreen" },
  globals: at(1280),
  beforeEach: [onPath("/currencies/USD"), motion(false)],
  render: () => <CurrencyPage code="USD" />,
} satisfies Meta;
export default meta;
type Story = StoryObj;

const doc = () => document.body;
const id = (name: string) => byId(doc(), name);
const num = (s: string) => Number(s.replace(/[^\d.]/g, ""));
const finalOf = (box: string) => num(within(id(box)).getByTestId("count-up").getAttribute("data-final")!);

export const RangeValues: Story = {
  name: "1년 최저 · 최고 · 평균 카드 — 오늘 점 위치 = (오늘 − 최저) / (최고 − 최저)",
  play: async () => {
    const [min, max, today] = [finalOf("route-min"), finalOf("route-max"), finalOf("big-rate")];
    await expect(min).toBeLessThan(max);
    const plane = id("route-plane");
    const pos = Number(plane.dataset.position);
    await expect(pos).toBeCloseTo(Math.min(1, Math.max(0, (today - min) / (max - min))), 2);
    plane.scrollIntoView({ block: "center" });
    await waitFor(() => expect(Math.abs(rect(plane).left + rect(plane).width / 2 - (rect(plane.parentElement!).left + rect(plane.parentElement!).width * pos))).toBeLessThanOrEqual(1), { timeout: 5000 });
    await expect(id("route-avg")).toHaveTextContent(/1년 평균 [\d,.]+원/);
    await expect(id("route-card")).toHaveTextContent("1년 최저");
    await expect(id("route-card")).toHaveTextContent("1년 최고");
  },
};

export const CountUps: Story = {
  name: "상세의 카운트업은 끝나면 모두 최종 값",
  beforeEach: () => allowMotion(),
  render: () => <Later />,
  play: async () =>
    withClock(async (clock) => {
      window.dispatchEvent(new Event(MOUNT));
      await clock.paint();
      id("route-card").scrollIntoView({ block: "center" });
      await clock.paint();
      const counts = () => [...id("currency-detail").querySelectorAll<HTMLElement>('[data-testid="count-up"]')];
      await expect(counts().length).toBeGreaterThanOrEqual(3);
      let moved = false;
      await clock.advance(1700, () => (moved ||= counts().some((c) => c.textContent !== c.dataset.final)));
      await expect(moved).toBe(true);
      for (const c of counts()) await expect(c.textContent).toBe(c.dataset.final);
    }),
};

const board = () => within(id("converter-board")).getByTestId("flap-board");
const label = () => board().getAttribute("aria-label")!;
const root = () => id("converter-board").querySelector<HTMLElement>('[data-testid="rolling-number"]')!;
const anims = () => [...id("converter-board").querySelectorAll('[data-testid="roll-strip"]')].flatMap((s) => s.getAnimations());
const moving = () => id("converter-board").querySelectorAll('[data-moving="true"]').length;
/** 글자판에 지금 보이는 글 — 칸 가운데에 걸린 띠 숫자 · 쉼표 칸 · '원' */
const visible = () =>
  [...root().querySelectorAll<HTMLElement>('[data-testid="roll-cell"], [data-testid="roll-suffix"]')]
    .filter((c) => c.getBoundingClientRect().width >= 0.5)
    .map((cell) => {
      if (cell.dataset.kind === "comma") return ",";
      if (!cell.dataset.kind) return cell.textContent!.trim();
      const box = cell.getBoundingClientRect();
      const hit = [...cell.querySelector('[data-testid="roll-strip"]')!.children].find((s) => {
        const r = s.getBoundingClientRect();
        const y = (r.top + r.bottom) / 2;
        return y >= box.top && y < box.bottom;
      });
      return (hit as HTMLElement | undefined)?.dataset.d ?? "?";
    })
    .join("");
const input = () => within(id("converter")).getAllByRole("textbox")[0]!;
const set = (v: string) => fireEvent.input(input(), { target: { value: v } });
/** 남은 움직임을 끝으로 보냄 */
const settle = () =>
  waitFor(async () => {
    anims().forEach((a) => a.finish());
    await expect([moving(), anims().length, visible()]).toEqual([0, 0, label()]);
  });

export const FirstBoard: Story = {
  name: "처음 화면의 글자판은 굴러가지 않고 처음부터 최종 값",
  play: async () => {
    const final = label();
    await expect([visible(), moving(), anims().length]).toEqual([final, 0, 0]);
    id("converter").scrollIntoView({ block: "center" });
    for (let i = 0; i < 6; i++) {
      await new Promise((r) => requestAnimationFrame(r));
      await expect([visible(), moving(), anims().length]).toEqual([final, 0, 0]);
    }
  },
};

export const Roll: Story = {
  name: "금액을 바꾸면 굴러서 새 값 · 중간 글을 거침 · 같은 입력은 같은 값",
  play: async () => {
    id("converter-board").scrollIntoView({ block: "center" });
    await settle();
    const before = num(label());
    await set("500");
    await waitFor(() => expect(anims().length).toBeGreaterThan(0));
    const list = anims();
    list.forEach((a) => a.pause());
    await expect(moving()).toBeGreaterThan(0);
    const end = Math.max(...list.map((a) => Number(a.effect!.getComputedTiming().endTime)));
    const seen = new Set<string>();
    for (let t = 0; t <= end; t += end / 20) {
      list.forEach((a) => (a.currentTime = t));
      seen.add(visible());
    }
    list.forEach((a) => a.finish()); // 끝 시각에 멈춘 움직임은 getAnimations 에서 빠져 여기서 직접 끝냄
    await settle();
    await expect(num(label())).toBeGreaterThan(before * 4.9);
    await expect(seen.size).toBeGreaterThan(2);
    await set("100");
    await settle();
    await expect(num(label())).toBe(before);
  },
};

export const Reduced: Story = {
  name: "움직임 줄이기 — 글자판은 처음부터 최종 값 · 금액을 바꾸면 바로 새 값",
  beforeEach: motion(true),
  play: async () => {
    const first = label();
    await expect([visible(), anims().length]).toEqual([first, 0]);
    await set("200");
    await waitFor(() => expect(label()).not.toBe(first));
    await expect([visible(), anims().length]).toEqual([label(), 0]);
    await expect(num(label())).toBeGreaterThan(num(first) * 1.9);
  },
};

export const BadInput: Story = {
  name: "틀린 입력은 '—' · 화면 읽기 이름은 늘 최종 값 한 문장",
  play: async () => {
    await expect(board()).toHaveAttribute("role", "img");
    await userEvent.clear(input());
    await userEvent.type(input(), "abc");
    await expect(input()).toHaveValue("");
    await expect(board()).toHaveAttribute("aria-label", "—");
    await userEvent.type(input(), "100");
    await expect(board()).toHaveAttribute("aria-label", expect.stringMatching(/^[\d,]+원$/));
  },
};
