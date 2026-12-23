// 창밖으로 보는 12달의 덮개 · 다시 보기 · 탑승권 들어오기 — e2e flights-window · flights-redesign 에서 옮김 (작업 0510)
//   덮은 비율 = 덮개와 창이 겹친 세로 길이 ÷ 창 높이 (닫힘 1 → 열림 0)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, userEvent, waitFor } from "storybook/test";
import { FlightsPage } from "@/features/flights/flights-page";
import { WindowMonths } from "@/features/flights/window/window-months";
import { setPathname } from "../../mocks/next-navigation";
import { withClock, type Clock, finishAnimations, frames as nextFrames } from "../../../ui/stories/_play/clock";
import { airfare, fxMonthly, travel } from "../_fixtures/flights";
import { fullMotion } from "../_play/motion";
import { colorIn } from "../_play/color";
import { byId, lines, overflowX, rect, round } from "../_play/page";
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
/**
 * 가짜 시간을 50ms 씩 흘리며 덮개를 적음 — 덮개의 CSS 전환은 가짜 시계를 따르지 않아 같은 시간으로 맞춤
 *   paint() 는 시간을 재지 않고 화면 감지 · 스타일 적용만 넘김
 */
function recorder(clock: Clock) {
  const frames: Frame[] = [];
  const born = new Map<Animation, number>();
  const note = () => frames.push({ t: clock.elapsed(), cover: cover(), state: view().dataset.state, visible: visible() });
  const run = async (ms: number) => {
    for (let t = 0; t < ms; t += 50) {
      await clock.tick(50);
      await clock.paint();
      if (!document.querySelector('[data-testid="window-view"]')) continue;
      for (const a of id("window-shade").getAnimations()) {
        if (!born.has(a)) born.set(a, clock.elapsed());
        a.pause();
        a.currentTime = clock.elapsed() - born.get(a)!;
      }
      note();
    }
  };
  return { frames, note, run };
}
const opened = () => waitFor(() => expect(view().dataset.state === "open" && cover() <= 0.05).toBe(true), { timeout: 8000 });
async function onlyRises(frames: Frame[]) {
  for (let i = 1; i < frames.length; i++) await expect(frames[i].cover).toBeLessThanOrEqual(frames[i - 1].cover + 0.02);
}
const months = () => [...document.querySelectorAll<HTMLElement>('[data-testid="window-month"]')].map((m) => ({ m: Number(m.dataset.month), v: m.dataset.value! }));
const lowest = () => months().reduce((a, b) => (Number(b.v) < Number(a.v) ? b : a)).m;
const pressed = () => [...document.querySelectorAll<HTMLElement>('[data-testid="window-month"][aria-pressed="true"]')].map((m) => Number(m.dataset.month));

const mountedLater: Story["play"] = () =>
  withClock(async (clock) => {
    const rec = recorder(clock);
    // 첫 그림은 창이 DOM 에 들어오는 순간에 적음 (화면 감지가 전달되기 전)
    const first = new MutationObserver(() => {
      if (!document.querySelector('[data-testid="window-view"]')) return;
      rec.note();
      first.disconnect();
    });
    first.observe(document.body, { childList: true, subtree: true });
    window.dispatchEvent(new Event(MOUNT));
    await rec.run(4000);
    const frames = rec.frames.filter((f) => f.visible);
    await expect(frames.length).toBeGreaterThan(10);
    await expect(frames[0].cover).toBeGreaterThanOrEqual(0.95);
    await expect(frames[0].state).toBe("closed");
    await onlyRises(frames);
    await expect(frames.at(-1)!.state).toBe("open");
    await expect(frames.at(-1)!.cover).toBeLessThanOrEqual(0.05);
  });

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
    await withClock(async (clock) => {
      const rec = recorder(clock);
      await rec.run(800);
      await expect(view()).toHaveAttribute("data-state", "closed");
      await expect(cover()).toBeGreaterThanOrEqual(0.95);
      const t0 = clock.elapsed();
      window.scrollTo(0, window.scrollY + rect(view()).top - window.innerHeight * 0.3);
      await rec.run(2200);
      const after = rec.frames.filter((f) => f.t > t0 && f.visible);
      await expect(after[0].cover).toBeGreaterThanOrEqual(0.9);
      const start = after.find((f) => f.cover < 0.9);
      const done = after.find((f) => f.cover <= 0.05);
      await expect(start!.t - t0).toBeLessThanOrEqual(600);
      await expect(done!.t - t0).toBeLessThanOrEqual(1800);
      await onlyRises(after);
    });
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
    await finishAnimations(id("window-shade").getAnimations());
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
    await withClock(async (clock) => {
      const rec = recorder(clock);
      window.dispatchEvent(new Event(MOUNT));
      await rec.run(600);
      const frames = rec.frames.filter((f) => f.visible);
      await expect(frames.length).toBeGreaterThan(10);
      await expect(Math.max(...frames.map((f) => f.cover))).toBeLessThanOrEqual(0.05);
    });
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
      await nextFrames();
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

// 작업 0615 — 이번 달 표시 (nowMonth 를 직접 넘겨 날짜에 기대지 않음 · 고정 자료: 가장 저렴한 달 11 · 가장 비싼 달 8 · 3월은 보통 달)
const points = travel[0].points;
const MID = 3;
const LOW = 11;
const HIGH = 8;
const buttons = () => [...document.querySelectorAll<HTMLElement>('[data-testid="window-month"], [data-testid="window-sheet-month"]')];
/** 휴대폰(592 미만)은 key 달(가장 싼 달 · 가장 비싼 달 · 이번 달) 줄만 보임 — 나머지는 CSS 로만 숨김 */
const shownButtons = () => buttons().filter((b) => b.checkVisibility());
const button = (m: number) => buttons().find((b) => Number(b.dataset.month) === m)!;
const hit = (p: DOMRect, q: DOMRect) => p.left < q.right - 0.5 && q.left < p.right - 0.5 && p.top < q.bottom - 0.5 && q.top < p.bottom - 0.5;
const barColor = (m: number) => getComputedStyle(button(m).querySelector(".wm-bar")!).backgroundColor;
const token = (name: string) => colorIn(doc(), `var(--color-${name})`);
const band = () => document.querySelector<HTMLElement>('[data-testid="window-band"], [data-testid="window-sheet-band"]')!;
// 막대 위치 · 높이 · "다시 보기" 위치 · 단추 높이 — 어느 달을 골라도 그대로여야 함
const layout = () => [rect(band()).top + window.scrollY, rect(band()).height, rect(id("window-replay")).top + window.scrollY, ...buttons().map((b) => rect(b).height)].map(round);

/** phone 이면 가로 막대(꼬리표), 아니면 세로 막대(막대 위 글) */
const thisMonth = (now: number, phone: boolean, tag: string, color: string): Story["play"] => async () => {
  await waitFor(() => expect(button(now)).toBeVisible());
  const value = button(now).dataset.value!;
  await expect([button(LOW).dataset.tone, button(HIGH).dataset.tone, button(MID).dataset.tone]).toEqual(["low", "high", "mid"]);
  const marks = document.querySelectorAll(".wm-now");
  await expect(marks).toHaveLength(1);
  const mark = button(now).querySelector<HTMLElement>(".wm-now")!;
  await expect(mark).toHaveTextContent("이번 달");
  await expect(button(now)).toHaveAccessibleName(`${now}월 ${phone ? tag : "이번 달"} ${value} 지수`);
  const check = async () => {
    if (phone) {
      await expect(mark).not.toBeVisible();
      const shown = button(now).querySelector<HTMLElement>(".wm-tag")!;
      await expect(shown).toBeVisible();
      await expect(shown).toHaveTextContent(tag);
      await expect(lines(shown)).toBe(1);
      // 0642: 시트 안은 12달 전부
      await expect(shownButtons()).toHaveLength(12);
      for (const b of shownButtons()) await expect(lines(b), `${b.dataset.month}월 한 줄`).toBe(1);
      await expect(getComputedStyle(shown).backgroundColor).toBe(token(color));
    } else {
      await expect(mark).toBeVisible();
      await expect(lines(mark)).toBe(1);
      await waitFor(() => expect(barColor(now)).toBe(token(color)));
      const box = rect(mark);
      const others = [...document.querySelectorAll('.wm-bar, .wm-month, [data-testid="window-cmp"]')];
      for (const o of others) await expect(hit(box, rect(o)), `"이번 달"이 ${o.textContent || o.className} 와 겹침`).toBe(false);
      await expect(box.left).toBeGreaterThanOrEqual(0);
      await expect(box.right).toBeLessThanOrEqual(window.innerWidth);
    }
    await expect(overflowX()).toBeLessThanOrEqual(0);
  };
  await check();
  const before = layout();
  // 열두 달은 HTML 에 모두 있음 · 휴대폰은 보이는 줄만 고름 (나머지 달은 12달 시트에서 · 시트는 새 스토리) · 마지막에 이번 달
  await expect(buttons()).toHaveLength(12);
  for (const m of [...(phone ? shownButtons() : buttons()).map((b) => Number(b.dataset.month)), now]) {
    await userEvent.click(button(m));
    await waitFor(() => expect(button(m)).toHaveAttribute("aria-pressed", "true"));
    await expect(layout(), `${m}월 고른 뒤 높이`).toEqual(before);
  }
  // 이번 달을 골라도 고른 표시와 이번 달을 둘 다 알아볼 수 있음
  await check();
  if (!phone) await waitFor(() => expect(getComputedStyle(button(now).querySelector(".wm-bar")!).boxShadow).not.toBe("none"));
};
const nowStory = (width: 270 | 800 | 1280, now: number, tag: string, color: string): Story => ({
  ...custom(width),
  // 640 미만은 구역이 접혀 "더 보기" 시트 안에서 12달 전부로 그림 (작업 0642)
  render: () => <WindowMonths points={points} nowMonth={now} inSheet={width < 640} />,
  play: thisMonth(now, width < 592, tag, color),
});

export const ThisMonth: Story = { ...nowStory(1280, MID, "이번 달", "pin-cheap"), name: "이번 달 — 파란 막대 + 글 · 겹침 없음 · 골라도 높이 그대로" };
export const ThisMonth800: Story = { ...nowStory(800, MID, "이번 달", "pin-cheap"), name: "800 · 이번 달" };
export const ThisMonthPhone: Story = { ...nowStory(270, MID, "이번 달", "pin-cheap"), name: "270 · 이번 달 — 파란 꼬리표 · 달마다 한 줄" };
export const ThisMonthLow: Story = { ...nowStory(1280, LOW, "이번 달 · 최저", "sun"), name: "이번 달 = 가장 저렴한 달 — 노랑 그대로 + 글" };
export const ThisMonthLowPhone: Story = { ...nowStory(270, LOW, "이번 달 · 최저", "sun"), name: "270 · 이번 달 · 최저 한 줄" };
export const ThisMonthHigh: Story = { ...nowStory(800, HIGH, "이번 달 · 최고", "pin-expensive"), name: "이번 달 = 가장 비싼 달 — 빨강 그대로 + 글" };
export const ThisMonthHighPhone: Story = { ...nowStory(270, HIGH, "이번 달 · 최고", "pin-expensive"), name: "270 · 이번 달 · 최고 한 줄" };

const unmarked: Story["play"] = async () => {
  await waitFor(() => expect(buttons().length).toBeGreaterThan(0));
  await expect(document.querySelectorAll(".wm-now")).toHaveLength(0);
  for (const b of buttons()) await expect(b.textContent).not.toContain("이번 달");
};
export const ThisMonthMissing: Story = {
  name: "이번 달 값이 없으면 표시 없음",
  render: () => <WindowMonths points={points.filter((p) => Number(p.period.slice(5, 7)) !== MID)} nowMonth={MID} />,
  play: unmarked,
};
