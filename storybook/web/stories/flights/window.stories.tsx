// 창밖으로 보는 12달의 덮개 · 다시 보기 · 탑승권 들어오기 — e2e flights-window · flights-redesign 에서 옮김 (작업 0510)
//   덮은 비율 = 덮개와 창이 겹친 세로 길이 ÷ 창 높이 (닫힘 1 → 열림 0)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, userEvent, waitFor } from "storybook/test";
import { FlightsPage } from "@/features/flights/flights-page";
import { setPathname } from "../../mocks/next-navigation";
import { withClock } from "../../../ui/stories/_play/clock";
import { airfare, fxMonthly, travel } from "../_fixtures/flights";
import { fullMotion } from "../_play/motion";
import { byId, rect } from "../_play/page";
import { at, custom } from "../_play/viewport";

const MOUNT = "story:flights-mount";
const page = () => <FlightsPage travel={travel} fxMonthly={fxMonthly} airfare={airfare} />;

/** 신호를 받은 뒤에 화면을 올림 — 문서를 새로 불러오지 않고 이 화면으로 이동해 온 것과 같음 */
function Later() {
  const [on, set] = useState(false);
  useEffect(() => {
    const go = () => set(true);
    window.addEventListener(MOUNT, go);
    return () => window.removeEventListener(MOUNT, go);
  }, []);
  return on ? page() : null;
}

const meta = {
  title: "운영/flights/창밖 12달",
  parameters: { layout: "fullscreen" },
  globals: at(1280),
  beforeEach: () => {
    window.scrollTo(0, 0);
    setPathname("/flights");
    return () => {
      setPathname("/currencies");
      window.scrollTo(0, 0);
    };
  },
  render: page,
} satisfies Meta;
export default meta;
type Story = StoryObj;

const doc = () => document.body;
const id = (name: string) => byId(doc(), name);
const view = () => id("window-view");
const cover = () => {
  const [a, b] = [rect(view()), rect(id("window-shade"))];
  return Math.max(0, Math.min(1, (Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)) / a.height));
};
const visible = () => {
  const r = rect(view());
  return r.height > 0 && r.top < window.innerHeight && r.bottom > 0;
};
type Frame = { t: number; cover: number; state: string | undefined; visible: boolean };
/** 매 프레임 덮개를 적음 — 창이 아직 없으면 건너뜀 */
function record() {
  const frames: Frame[] = [];
  const t0 = performance.now();
  let on = true;
  const tick = () => {
    if (!on) return;
    if (document.querySelector('[data-testid="window-view"]')) frames.push({ t: performance.now() - t0, cover: cover(), state: view().dataset.state, visible: visible() });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return { frames, now: () => performance.now() - t0, stop: () => ((on = false), frames) };
}
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const opened = () => waitFor(() => expect(view().dataset.state === "open" && cover() <= 0.05).toBe(true), { timeout: 8000 });
async function onlyRises(frames: Frame[]) {
  for (let i = 1; i < frames.length; i++) await expect(frames[i].cover).toBeLessThanOrEqual(frames[i - 1].cover + 0.02);
}
const months = () => [...document.querySelectorAll<HTMLElement>('[data-testid="window-month"]')].map((m) => ({ m: Number(m.dataset.month), v: m.dataset.value! }));
const lowest = () => months().reduce((a, b) => (Number(b.v) < Number(a.v) ? b : a)).m;
const pressed = () => [...document.querySelectorAll<HTMLElement>('[data-testid="window-month"][aria-pressed="true"]')].map((m) => Number(m.dataset.month));

const mountedLater: Story["play"] = async () => {
  const rec = record();
  window.dispatchEvent(new Event(MOUNT));
  await waitFor(() => expect(view()).toBeInTheDocument());
  await opened();
  await wait(200);
  const frames = rec.stop().filter((f) => f.visible);
  await expect(frames.length).toBeGreaterThan(10);
  await expect(frames[0].cover).toBeGreaterThanOrEqual(0.95);
  await expect(frames[0].state).toBe("closed");
  await onlyRises(frames);
  await expect(frames.at(-1)!.cover).toBeLessThanOrEqual(0.05);
};

export const FirstFrame: Story = {
  name: "서버 첫 그림부터 닫힘 — 처음 보이는 프레임 덮개 가득 · 올라가기만",
  ...custom(1280, 4200),
  beforeEach: fullMotion,
  render: () => <Later />,
  play: async (ctx) => {
    const server = new DOMParser().parseFromString(renderToStaticMarkup(page()), "text/html");
    await expect(server.querySelector('[data-testid="window-view"]')?.getAttribute("data-state")).toBe("closed");
    await mountedLater!(ctx);
  },
};

export const WhenSeen: Story = {
  name: "화면 아래에서는 닫힌 채 — 보이면 0.6초 안에 올라가기 시작 · 1.8초 안에 열림",
  ...custom(1280, 360),
  beforeEach: fullMotion,
  play: async () => {
    await waitFor(() => expect(view()).toBeInTheDocument());
    await expect(visible()).toBe(false);
    await wait(800);
    await expect(view()).toHaveAttribute("data-state", "closed");
    await expect(cover()).toBeGreaterThanOrEqual(0.95);
    const rec = record();
    await wait(100);
    const t0 = rec.now();
    window.scrollTo(0, window.scrollY + rect(view()).top - window.innerHeight * 0.3);
    await wait(2200);
    const after = rec.stop().filter((f) => f.t >= t0 && f.visible);
    await expect(after[0].cover).toBeGreaterThanOrEqual(0.9);
    const start = after.find((f) => f.cover < 0.9);
    const done = after.find((f) => f.cover <= 0.05);
    await expect(start!.t - t0).toBeLessThanOrEqual(600);
    await expect(done!.t - t0).toBeLessThanOrEqual(1800);
    await onlyRises(after);
  },
};

export const ClientNav: Story = {
  name: "다른 화면에서 이동해 와도 닫히는 모습이 안 보임 — 처음부터 닫힘 · 올라가기만",
  ...custom(1280, 2600),
  beforeEach: fullMotion,
  render: () => <Later />,
  play: mountedLater,
};

export const Replay: Story = {
  name: "다시 보기만 닫혔다 열림 — 1월부터 12월까지 지나 가장 싼 달에서 멈춤",
  ...custom(1280, 900),
  beforeEach: fullMotion,
  play: async () => {
    await waitFor(() => expect(view()).toBeInTheDocument());
    window.scrollTo(0, window.scrollY + rect(view()).top - window.innerHeight * 0.2);
    await opened();
    await wait(400);
    await expect(cover()).toBeLessThanOrEqual(0.05);
    const all = months().map((x) => x.m);
    const low = lowest();
    const finishShade = () => id("window-shade").getAnimations().forEach((a) => a.finish());
    const flap = () => Number(id("window-flap").textContent!.replace("월", ""));
    await withClock(async (clock) => {
      id("window-replay").click();
      await clock.tick(0);
      await expect(view()).toHaveAttribute("data-state", "closed");
      finishShade();
      await expect(cover()).toBeGreaterThanOrEqual(0.7);
      const seen: number[] = [];
      for (let t = 0; t < 60_000; t += 48) {
        await clock.tick(48);
        if (flap() !== seen.at(-1)) seen.push(flap());
        if (view().dataset.state === "open" && flap() === low && seen.includes(all.at(-1)!)) break;
      }
      await clock.advance(600, undefined, 48);
      const expected = [...all, ...(all.at(-1) === low ? [] : [low])];
      await expect(seen.slice(Math.max(0, seen.indexOf(all[0], seen.length > expected.length ? 1 : 0)))).toEqual(expected);
      finishShade();
      await expect(view()).toHaveAttribute("data-state", "open");
      await expect(cover()).toBeLessThanOrEqual(0.05);
      await expect(id("window-tag")).toHaveTextContent("가장 저렴한 달");
      await expect(pressed()).toEqual([low]);
    });
  },
};

export const Reduced: Story = {
  name: "움직임 줄이기 — 처음부터 열림 · 달 고르기 · 다시 보기는 바로 가장 싼 달",
  ...custom(1280, 4200),
  render: () => <Later />,
  play: async () => {
    const rec = record();
    window.dispatchEvent(new Event(MOUNT));
    await waitFor(() => expect(view()).toBeInTheDocument());
    await wait(600);
    const frames = rec.stop().filter((f) => f.visible);
    await expect(frames.length).toBeGreaterThan(10);
    await expect(Math.max(...frames.map((f) => f.cover))).toBeLessThanOrEqual(0.05);
    await expect(view()).toHaveAttribute("data-state", "open");
    const low = lowest();
    const other = months().find((x) => x.m !== low)!;
    await userEvent.click(document.querySelector<HTMLElement>(`[data-testid="window-month"][data-month="${other.m}"]`)!);
    await waitFor(() => expect(id("window-flap")).toHaveTextContent(`${other.m}월`), { timeout: 300 });
    await waitFor(() => expect(id("window-value").textContent).toBe(other.v), { timeout: 300 });
    await userEvent.click(id("window-replay"));
    await waitFor(() => expect(id("window-flap")).toHaveTextContent(`${low}월`), { timeout: 400 });
    await expect(view()).toHaveAttribute("data-state", "open");
    await expect(id("window-tag")).toHaveTextContent("가장 저렴한 달");
  },
};

const slide = () => id("flights-ticket").closest<HTMLElement>('[data-testid="slide-in"]')!;
const counts = () => [...id("yoy-cards").querySelectorAll<HTMLElement>('[data-testid="count-up"]')];
const finals = async () => {
  for (const c of counts()) await expect(c.textContent).toBe(c.dataset.final);
};

export const TicketStill: Story = {
  name: "움직임 줄이기 — 탑승권은 처음부터 제자리 · 숫자는 처음부터 최종 값",
  play: async () => {
    await waitFor(() => expect(slide()).toBeInTheDocument());
    slide().scrollIntoView();
    for (let i = 0; i < 4; i++) {
      await expect(slide().getAnimations()).toHaveLength(0);
      await expect(counts().length).toBeGreaterThanOrEqual(2);
      await finals();
      await wait(60);
    }
  },
};

export const TicketSlides: Story = {
  name: "탑승권이 왼쪽에서 들어와 제자리(±1px) · 끝나면 숫자 = 최종 값",
  beforeEach: fullMotion,
  play: async () => {
    await waitFor(() => expect(slide()).toBeInTheDocument());
    const home = () => rect(document.getElementById("flights-title")!).left;
    slide().scrollIntoView();
    await waitFor(
      async () => {
        await expect(Math.abs(rect(id("flights-ticket")).left - home())).toBeLessThanOrEqual(1);
        await expect(getComputedStyle(slide()).opacity).toBe("1");
        await finals();
      },
      { timeout: 5000 },
    );
  },
};
