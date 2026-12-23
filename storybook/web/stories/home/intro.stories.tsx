// 공항 인트로 — 끝 장면 · 움직임 줄이기 · 키보드 가두기. e2e intro 에서 옮김 (작업 0510)
//   검사 브라우저는 그래픽 가속이 없어 3D 없는 가벼운 배경으로 흐름만 돔
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { expect } from "storybook/test";
import { Intro } from "@/features/intro/intro";
import { TabBar } from "@/features/tab-bar/tab-bar";
import { introDataOf } from "@/features/intro/state/intro-data";
import { latestAll, signalList } from "../_fixtures/currencies";
import { travel } from "../_fixtures/flights";
import { levels } from "../_fixtures/prices";
import { fullMotion, reducedMedia } from "../_play/motion";
import { byId, rect } from "../_play/page";
import { custom } from "../_play/viewport";
import { type Clock, withClock } from "../../../ui/stories/_play/clock";
import { HomePage, onDefaultHero } from "./page";

const data = introDataOf({
  latest: { ok: true, data: latestAll },
  signals: { ok: true, data: signalList },
  airFare: { ok: true, data: { indicator: "kosis-cpi:air-fare", points: travel[0].points } as never },
  levels: { ok: true, data: levels },
});

/** 인트로는 마운트하며 로딩 타이머를 걸어서, play 가 가짜 시계를 둔 뒤에 띄움 */
const MOUNT = "story:intro-mount";
function IntroOnCue() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const show = () => setOn(true);
    window.addEventListener(MOUNT, show);
    return () => window.removeEventListener(MOUNT, show);
  }, []);
  return on ? <Intro data={data} /> : null;
}

const meta = {
  title: "운영/home/인트로",
  globals: custom(1440).globals,
  parameters: { layout: "fullscreen", ...custom(1440).parameters },
  beforeEach: onDefaultHero,
  render: () => (
    <>
      <HomePage />
      <IntroOnCue />
    </>
  ),
} satisfies Meta;
export default meta;

type Story = StoryObj;

const id = (name: string) => byId(document.body, name);
const find = (selector: string) => document.querySelector<HTMLElement>(selector);
const intro = () => find('[data-testid="intro"]');
const stepIs = (text: string) => !!intro() && id("intro-step").textContent!.includes(text);
/** 조건이 될 때까지 가짜 시간만 흘림 (실제 시간은 기다리지 않음) */
const until = async (clock: Clock, done: () => boolean, what: string) => {
  for (let i = 0; i < 400 && !done(); i++) await clock.tick(50);
  if (!done()) throw new Error(`가짜 20초 안에 되지 않음: ${what}`);
};
const arrowDown = () => window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown" }));
const mount = async (clock: Clock) => {
  window.dispatchEvent(new Event(MOUNT));
  await clock.tick(0);
};
/** 인트로를 띄우고 로딩이 끝나 1단계가 될 때까지 */
const open = async (clock: Clock) => {
  await mount(clock);
  await until(clock, () => stepIs("1 / 5 · 터미널 입구") && !find('[data-testid="intro-loading"]'), "1단계");
};
/** userEvent 는 가짜 시계에서 멈춰, 입력 · 누르기는 DOM 으로 직접 */
const type = async (clock: Clock, el: HTMLInputElement, text: string) => {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(el, text);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  await clock.tick(50);
};
const press = async (clock: Clock, name: string) => {
  await until(clock, () => !!document.querySelector(`[data-testid="${name}"]`), name);
  await expect(id(name).closest("[inert]")).toBeNull();
  id(name).click();
  await clock.tick(50);
};
/** 파리를 찾아 4단계(이륙)까지 */
const toFlight = async (clock: Clock) => {
  await open(clock);
  const search = id("intro-search") as HTMLInputElement;
  await type(clock, search, "파리");
  search.form!.requestSubmit();
  await until(clock, () => stepIs("2 / 5 · 환전소"), "2단계");
  await press(clock, "intro-next");
  await until(clock, () => stepIs("3 / 5 · 게이트"), "3단계");
  await press(clock, "intro-boardbtn");
  await until(clock, () => stepIs("4 / 5 · 이륙"), "4단계");
};
/** CSS · 브라우저 애니메이션은 가짜 시계를 따르지 않아, 나타난 뒤 흐른 가짜 시간으로 맞춤 */
const seek = (el: Element, ms: number) =>
  el.getAnimations().forEach((a) => {
    a.pause();
    a.currentTime = ms;
  });

/** 4단계에서 아래 키 → 이륙 → 끝 장면 · paint() 는 시간을 재지 않고, 애니메이션 값이 화면에 그려지도록 프레임만 넘김 */
const flyByClock = async (clock: Clock) => {
  const seen: { tint?: number; logoAt?: number; gone?: number; logo?: DOMRect } = {};
  const born: { tint?: number; logo?: number } = {};
  for (let i = 0; i < 400 && seen.gone === undefined; i++) {
    if (intro() && !stepIs("5 / 5")) arrowDown();
    await clock.tick(50);
    const now = clock.elapsed();
    if (!intro()) {
      seen.gone = now;
      break;
    }
    const tint = find('[data-testid="intro-end-tint"]');
    if (tint && seen.tint === undefined) {
      born.tint ??= now;
      await clock.paint();
      seek(tint, now - born.tint);
      if (Number(getComputedStyle(tint).opacity) > 0.02) seen.tint = now;
    }
    const logo = find('[data-testid="intro-end-logo"]');
    if (!logo) continue;
    if (born.logo === undefined) {
      born.logo = seen.logoAt = now;
      await clock.paint();
    } else if (!seen.logo && now - born.logo >= 1100) {
      seek(logo, now - born.logo);
      await clock.paint();
      seen.logo = rect(logo) as DOMRect;
    }
  }
  return seen;
};

export const End: Story = {
  name: "끝 장면 — 파랑 면 → 로고가 메뉴 로고 자리로(±2px) → 약 2.5초 뒤 새 홈 · 사진 · 오류 없음",
  beforeEach: fullMotion,
  play: async () => {
    const errors: string[] = [];
    const real = console.error;
    console.error = (...args: unknown[]) => void errors.push(String(args[0]).slice(0, 200));
    try {
      let seen: Awaited<ReturnType<typeof flyByClock>> = {};
      await withClock(async (clock) => {
        await toFlight(clock);
        seen = await flyByClock(clock);
      });
      // 순서 — 파랑 면 → 로고 → 인트로 층 사라짐 (약 2.5초)
      await expect(seen.tint).toBeDefined();
      await expect(seen.logoAt).toBeGreaterThan(seen.tint!);
      await expect(seen.gone).toBeGreaterThan(seen.logoAt!);
      const seconds = (seen.gone! - seen.tint!) / 1000;
      await expect(seconds).toBeGreaterThan(2.0);
      await expect(seconds).toBeLessThan(3.4);
      const menu = rect(find('header a[href="/"] span')!);
      await expect(Math.abs(seen.logo!.left - menu.left)).toBeLessThanOrEqual(2);
      await expect(Math.abs(seen.logo!.top - menu.top)).toBeLessThanOrEqual(2);
      await expect(Math.abs(seen.logo!.width - menu.width)).toBeLessThanOrEqual(2);
      await expect(id("home-hero")).toBeVisible();
      await expect(find('[data-testid="ticket"]')).toBeNull();
      await expect(performance.getEntriesByType("resource").filter((e) => /\/images\/photos\/(window|country)-/.test(e.name))).toEqual([]);
    } finally {
      console.error = real;
    }
    await expect(errors).toEqual([]);
  },
};

export const EndReduced: Story = {
  name: "움직임 줄이기 — 끝 장면(파랑 면 · 로고) 없이 바로 새 홈",
  beforeEach: () => reducedMedia(true),
  play: async () => {
    let drawn = false;
    const watch = new MutationObserver(() => {
      if (find('[data-testid="intro-end-tint"], [data-testid="intro-end-logo"]')) drawn = true;
    });
    watch.observe(document.body, { childList: true, subtree: true });
    await withClock(async (clock) => {
      await toFlight(clock);
      await until(
        clock,
        () => {
          if (intro()) arrowDown();
          return !intro();
        },
        "인트로 닫힘",
      );
    });
    watch.disconnect();
    await expect(intro()).toBeNull();
    await expect(id("home-hero")).toBeVisible();
    await expect(drawn).toBe(false);
  },
};

export const LoadingReduced: Story = {
  name: "움직임 줄이기 — 로딩 화면은 넘김 · 열림 없이 페이드만 · 흐름은 같음",
  beforeEach: () => reducedMedia(true),
  play: async () => {
    await withClock(async (clock) => {
      await mount(clock);
      await expect(id("intro-loading")).toHaveAttribute("data-still", "true");
      await until(clock, () => stepIs("1 / 5 · 터미널 입구") && !find('[data-testid="intro-loading"]'), "1단계");
    });
  },
};

const inert = () =>
  Object.fromEntries(
    ["header", "main#main", "footer", '[data-testid="intro"]'].map((q) => {
      const el = find(q);
      return [q, el ? el.closest("[inert]") !== null : "없음"];
    }),
  );

const keyboardTrap: NonNullable<Story["play"]> = async () => {
  const keyboard = (await import("vitest/browser")).userEvent;
  const stops = async (shift: boolean) => {
    const seen: string[] = [];
    for (let i = 0; i < 20; i++) {
      await keyboard.tab({ shift });
      const el = document.activeElement as HTMLElement;
      const name = el.dataset.testid ?? `${el.tagName} ${(el.textContent ?? "").trim().slice(0, 20)}`;
      seen.push(el.closest('[data-testid="intro"]') ? name : `밖: ${name}`);
    }
    return seen;
  };
  // 로딩 · 포커스 지연 · 닫힘은 가짜 시계로, Tab 은 실제 키 입력이라 시계를 되돌린 뒤
  await withClock(async (clock) => {
    await open(clock);
    await until(clock, () => document.activeElement === id("intro-search"), "검색칸 포커스");
  });
  await expect(inert()).toEqual({ header: true, "main#main": true, footer: true, '[data-testid="intro"]': false });
  for (const shift of [false, true]) {
    const seen = await stops(shift);
    await expect(seen.filter((x) => x.startsWith("밖:"))).toEqual([]);
    await expect(seen).toEqual(expect.arrayContaining(["intro-skip", "intro-search", "intro-chip"]));
  }
  // 누르기 · Esc 는 실제 입력(vitest/browser 는 페이지 타이머를 쓰지 않아 가짜 시계 안에서도 됨)
  await withClock(async (clock) => {
    await keyboard.click(document.querySelectorAll<HTMLElement>('[data-testid="intro-chip"]')[0]);
    await until(clock, () => !!find('[data-testid="intro-budget"]') && document.activeElement === id("intro-budget"), "예산칸 포커스");
  });
  for (const shift of [false, true]) await expect((await stops(shift)).filter((x) => x.startsWith("밖:"))).toEqual([]);
  await withClock(async (clock) => {
    await keyboard.keyboard("{Escape}");
    await until(clock, () => !intro(), "Esc 로 닫힘");
  });
  await expect(JSON.parse(localStorage.getItem("flapfx:picked") ?? "null")).toMatchObject({ country: "JPN" });
  await expect(document.activeElement?.matches('main#main, [data-testid="home-hero"] form.hp-ask input')).toBe(true);
  await expect(inert()).toEqual({ header: false, "main#main": false, footer: false, '[data-testid="intro"]': "없음" });
  await expect(document.documentElement.style.overflow).not.toBe("hidden");
};
export const Trap: Story = { name: "열린 동안 Tab 은 인트로 안 · 뒤 화면 inert · Esc 로 닫힘 (움직임 기본)", beforeEach: fullMotion, play: keyboardTrap };
export const TrapReduced: Story = { name: "열린 동안 Tab 은 인트로 안 · 뒤 화면 inert · Esc 로 닫힘 (움직임 줄이기)", beforeEach: () => reducedMedia(true), play: keyboardTrap };

export const TabBarInert: Story = {
  name: "인트로가 열리면 탭 바는 inert (작업 0641)",
  render: () => (
    <>
      <HomePage />
      <TabBar />
      <IntroOnCue />
    </>
  ),
  play: async () => {
    await expect(id("tab-bar").closest("[inert]")).toBeNull();
    await withClock(async (clock) => {
      await open(clock);
      await expect(id("tab-bar").closest("[inert]")).not.toBeNull();
    });
  },
};
