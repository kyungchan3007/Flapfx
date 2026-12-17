// 홈 캐러셀 자동 넘김 · 숨은 장 · 붙기 전후 · 동남아 두 장의 빈 값 — e2e home-carousel · home-carousel-reduced · home-sea 에서 옮김 (작업 0510)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { expect, userEvent, waitFor } from "storybook/test";
import { useEffect, useState } from "react";
import { withClock } from "../../../ui/stories/_play/clock";
import { fullMotion, reducedMedia } from "../_play/motion";
import { byId, rect } from "../_play/page";
import { at, custom } from "../_play/viewport";
import { HomePage, onHome } from "./page";

const meta = {
  title: "운영/home/캐러셀 동작",
  parameters: { layout: "fullscreen" },
  globals: at(1280),
  beforeEach: onHome,
  render: () => <HomePage />,
} satisfies Meta;
export default meta;

type Story = StoryObj;

const id = (name: string) => byId(document.body, name);
type Slide = "card" | "board" | "sea";
const tab = (key: Slide) => document.querySelector<HTMLElement>(`[data-testid="hero-tab"][data-slide="${key}"]`)!;
const activeSlide = () => document.querySelector<HTMLElement>('[data-testid="hero-slide"][data-active="true"]')?.dataset.slide;
/** 마운트 때 거는 자동 넘김 타이머까지 가짜 시계로 잡으려고 play 에서 띄움 */
const MOUNT = "story:home-mount";
function HomeOnCue() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const show = () => setOn(true);
    window.addEventListener(MOUNT, show);
    return () => window.removeEventListener(MOUNT, show);
  }, []);
  return on ? <HomePage /> : null;
}
const ready = async () => {
  await waitFor(() => expect(id("hero-carousel")).toBeVisible());
  await document.fonts.ready;
};
const show = async (key: Slide) => {
  await ready();
  tab(key).click();
  await waitFor(() => expect(activeSlide()).toBe(key));
};

export const Auto: Story = {
  name: "7초마다 card → board → sea · 자동 중 알림 끔 · 단추로 넘기면 polite",
  beforeEach: fullMotion,
  play: async () => {
    await ready();
    await expect(id("hero-live")).toHaveAttribute("aria-live", "off");
    await withClock(async (clock) => {
      // 마우스 · 초점 없이 눌러 넘김 시간을 가짜 시계로 다시 시작
      tab("board").click();
      await clock.tick();
      tab("card").click();
      await clock.tick();
      for (const next of ["board", "sea"] as const) {
        const now = activeSlide();
        await clock.tick(6800);
        await expect(activeSlide()).toBe(now);
        await clock.tick(300);
        await expect(activeSlide()).toBe(next);
        await expect(id("hero-live")).toHaveAttribute("aria-live", "off");
      }
      id("hero-next").click();
      await clock.tick();
      await expect(id("hero-live")).toHaveAttribute("aria-live", "polite");
    });
  },
};

const hiddenNeverFocused = (key: Slide): Story => ({
  name: `${key} 장 — Tab 80번에 숨은 장 안의 요소 초점 0`,
  play: async () => {
    await show(key);
    // inert 판정은 실제 키보드로만 됨
    const keyboard = (await import("vitest/browser")).userEvent;
    (document.activeElement as HTMLElement | null)?.blur();
    const bad: string[] = [];
    let inside = 0;
    for (let i = 0; i < 80; i++) {
      await keyboard.tab();
      const slide = document.activeElement?.closest<HTMLElement>('[data-testid="hero-slide"]');
      if (!slide) continue;
      inside++;
      if (slide.dataset.active !== "true") bad.push(`${slide.dataset.slide}: ${document.activeElement?.textContent?.trim().slice(0, 20)}`);
    }
    await expect(inside).toBeGreaterThan(0);
    await expect(bad).toEqual([]);
  },
});
export const HiddenCard: Story = hiddenNeverFocused("card");
export const HiddenBoard: Story = hiddenNeverFocused("board");
export const HiddenSea: Story = hiddenNeverFocused("sea");

/** 서버 그림을 먼저 놓고 붙인 뒤의 hero 높이 · 아래 요소 위치 · 오류를 돌려줌 */
async function hydrate(host: HTMLElement) {
  host.innerHTML = renderToString(<HomePage />);
  await document.fonts.ready;
  const hero = () => byId(host, "hero-carousel");
  const layout = () => {
    const next = hero().nextElementSibling ?? hero().parentElement!.nextElementSibling!;
    return { heroH: Math.round(rect(hero()).height), nextTop: Math.round(rect(next).top + window.scrollY) };
  };
  const before = layout();
  const errors: string[] = [];
  const real = console.error;
  console.error = (...args: unknown[]) => void errors.push(String(args[0]).slice(0, 200));
  let root!: ReturnType<typeof hydrateRoot>;
  try {
    await withClock(async (clock) => {
      root = hydrateRoot(host, <HomePage />, { onRecoverableError: (e) => void errors.push(String(e).slice(0, 200)) });
      await clock.advance(800, undefined, 100);
    });
    await document.fonts.ready;
  } finally {
    console.error = real;
  }
  return { before, after: layout(), errors, hero, done: () => root.unmount() };
}
const host: Story["render"] = () => <div data-testid="ssr-host" />;

export const HydrateReduced: Story = {
  name: "움직임 줄이기 — 붙기 전후 hero 높이 · 아래 요소 위치 같음",
  render: host,
  beforeEach: () => reducedMedia(true),
  play: async () => {
    const page = await hydrate(id("ssr-host"));
    await waitFor(() => expect(page.hero()).toHaveAttribute("data-auto", "off"));
    await expect(page.after).toEqual(page.before);
    await expect(page.errors).toEqual([]);
    page.done();
  },
};

export const HydrateMotion: Story = {
  name: "움직임 켜짐 — 붙는 동안 오류 0 · 자동 넘김 켜짐 · 단추 이름 · 노란 줄 하나",
  render: host,
  beforeEach: fullMotion,
  play: async () => {
    const page = await hydrate(id("ssr-host"));
    const root = id("ssr-host");
    await expect(page.hero()).toHaveAttribute("data-auto", "on");
    await expect(byId(root, "hero-play")).toHaveAccessibleName("자동 넘김 멈춤");
    await expect(root.querySelectorAll('[data-testid="hero-progress"]')).toHaveLength(1);
    await expect(page.errors).toEqual([]);
    page.done();
  },
};

/** aria-hidden 을 뺀 글 */
const spoken = (el: Element) => {
  const copy = el.cloneNode(true) as Element;
  copy.querySelectorAll('[aria-hidden="true"]').forEach((x) => x.remove());
  return (copy.textContent ?? "").replace(/\s+/g, " ").trim();
};
const chip = (city: string) => document.querySelector<HTMLElement>(`[data-testid="sea-chip"][data-city="${city}"]`)!;
const front = () => document.querySelector<HTMLElement>('[data-testid="sea-postcard"][data-front="true"]')!;

export const NoRateCard: Story = {
  name: "엽서 · 다낭(VND)은 ECOS 로 받아 숫자와 동 단위를 보임 · 값 없음 아님",
  play: async () => {
    await show("card");
    await userEvent.click(chip("다낭"));
    await waitFor(() => expect(front().dataset.city).toBe("다낭"), { timeout: 4000 });
    await expect(id("sea-fact-rate").textContent).toMatch(/\d/);
    await expect(id("sea-fact-rate")).toHaveTextContent("동");
    await expect(spoken(front())).not.toContain("자료 미제공");
  },
};

export const ReducedChip: Story = {
  name: "움직임 줄이기 — 칩을 누르면 바로 그 엽서 · 저절로 넘어가지 않음",
  beforeEach: () => reducedMedia(true),
  render: () => <HomeOnCue />,
  play: async () => {
    await withClock(async (clock) => {
      window.dispatchEvent(new Event(MOUNT));
      await clock.tick(0);
      tab("card").click();
      await clock.tick(16);
      // 누르기 전에도 저절로 넘어가지 않음
      const first = front().dataset.city;
      await clock.advance(4500, undefined, 100);
      await expect(front().dataset.city).toBe(first);
      chip("세부").click();
      await clock.tick(16);
      await expect(front().dataset.city).toBe("세부");
      await clock.advance(4500, undefined, 100);
      await expect(front().dataset.city).toBe("세부");
    });
  },
};

export const NoRateBoard: Story = {
  name: "안내판 · 다낭 · 세부도 ECOS 로 받아 숫자 · 값 없음 아님 · 모든 줄은 숫자나 값 없음",
  play: async () => {
    await show("board");
    const row = (code: string) => document.querySelector<HTMLElement>(`[data-testid="sea-board-row"][data-code="${code}"]`)!;
    for (const code of ["DAD", "CEB"]) {
      const rate = row(code).querySelector<HTMLElement>('[data-testid="sea-rate"]')!;
      await expect(rate.textContent).toMatch(/\d/);
      await expect(rate).not.toHaveTextContent("자료 미제공");
    }
    for (const code of ["BKK", "DAD", "DPS", "CXR", "CEB", "SIN"]) await expect(row(code).textContent).toMatch(/\d|자료 미제공/);
  },
};

const WIDE_FONT = `*{font-family:"Arial Black","Verdana",sans-serif !important;letter-spacing:0.02em !important}`;
const inside = (wide: boolean): Story => ({
  name: `270 · 두 장의 글 · 조작이 장 밖으로 안 나감${wide ? " (넓은 글꼴)" : ""}`,
  ...custom(270, 900),
  play: async () => {
    await ready();
    const style = document.createElement("style");
    style.textContent = wide ? WIDE_FONT : "";
    document.head.append(style);
    try {
      for (const key of ["card", "board"] as const) {
        await show(key);
        const out = () => {
          const el = id(`sea-${key}`);
          const box = rect(el);
          return [...el.querySelectorAll("h1, h2, p, a, button, input, b, td, th, li")]
            .filter((x) => {
              const r = x.getBoundingClientRect();
              return r.width > 1 && x.checkVisibility() && !x.closest('[aria-hidden="true"]') && (r.left < box.left - 1 || r.right > box.right + 1 || r.bottom > box.bottom + 1);
            })
            .map((x) => `${x.tagName} ${(x.textContent ?? "").trim().slice(0, 20)}`);
        };
        await waitFor(() => expect(out()).toEqual([]), { timeout: 3000 });
      }
    } finally {
      style.remove();
    }
  },
});
export const Inside270: Story = inside(false);
export const Inside270Wide: Story = inside(true);
