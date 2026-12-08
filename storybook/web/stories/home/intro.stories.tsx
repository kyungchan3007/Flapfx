// 공항 인트로 — 끝 장면 · 움직임 줄이기 · 키보드 가두기. e2e intro 에서 옮김 (작업 0510)
//   검사 브라우저는 그래픽 가속이 없어 3D 없는 가벼운 배경으로 흐름만 돔
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { Intro } from "@/features/intro/intro";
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

const meta = {
  title: "운영/home/인트로",
  globals: custom(1440).globals,
  parameters: { layout: "fullscreen", ...custom(1440).parameters },
  beforeEach: onDefaultHero,
  render: () => (
    <>
      <HomePage />
      <Intro data={data} />
    </>
  ),
} satisfies Meta;
export default meta;

type Story = StoryObj;

const id = (name: string) => byId(document.body, name);
const find = (selector: string) => document.querySelector<HTMLElement>(selector);
const intro = () => find('[data-testid="intro"]');
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
const step = (text: string, timeout = 8000) => waitFor(() => expect(id("intro-step")).toHaveTextContent(text), { timeout });
const open = async () => {
  await waitFor(() => expect(intro()).not.toBeNull());
  await step("1 / 5 · 터미널 입구");
  await waitFor(() => expect(find('[data-testid="intro-loading"]')).toBeNull(), { timeout: 8000 });
};
const click = async (name: string) => {
  await waitFor(() => expect(id(name)).toBeVisible(), { timeout: 5000 });
  await userEvent.click(id(name));
};
/** 파리를 찾아 4단계(이륙)까지 */
const toFlight = async () => {
  await open();
  await userEvent.type(id("intro-search"), "파리{Enter}");
  await step("2 / 5 · 환전소");
  await click("intro-next");
  await step("3 / 5 · 게이트");
  await click("intro-boardbtn");
  await step("4 / 5 · 이륙");
};
/** 로딩 · 탑승권 출력처럼 확인 대상이 아닌 기다림만 10배 빠르게 — 끝 장면 전에 되돌림 */
let slow: typeof window.setTimeout | null = null;
const hurry = () => {
  const real = (slow = window.setTimeout);
  window.setTimeout = ((fn: () => void, ms?: number) => real.call(window, fn, (ms ?? 0) / 10)) as unknown as typeof window.setTimeout;
  return unhurry;
};
const unhurry = () => {
  if (slow) window.setTimeout = slow;
  slow = null;
};
/** CSS · 브라우저 애니메이션은 가짜 시계를 따르지 않아, 나타난 뒤 흐른 가짜 시간으로 맞춤 */
const seek = (el: Element, ms: number) =>
  el.getAnimations().forEach((a) => {
    a.pause();
    a.currentTime = ms;
  });

/** 4단계에서 아래 키 → 이륙 → 끝 장면을 가짜 시계로 · 실제 시간은 기다리지 않고, 그리기가 필요한 순간만 한 화면씩 */
const flyByClock = async (clock: Clock) => {
  const seen: { tint?: number; logoAt?: number; gone?: number; logo?: DOMRect } = {};
  const born: { tint?: number; logo?: number } = {};
  await clock.paint(); // 이미 예약된 실제 프레임을 흘려 이륙 계산이 가짜 시계로 넘어오게
  for (let i = 0; i < 400 && seen.gone === undefined; i++) {
    if (intro() && !id("intro-step").textContent!.startsWith("5 / 5")) window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown" }));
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
  beforeEach: () => {
    const back = [fullMotion(), hurry()];
    return () => back.reverse().forEach((f) => f());
  },
  play: async () => {
    const errors: string[] = [];
    const real = console.error;
    console.error = (...args: unknown[]) => void errors.push(String(args[0]).slice(0, 200));
    try {
      await toFlight();
      unhurry();
      let seen: Awaited<ReturnType<typeof flyByClock>> = {};
      await withClock(async (clock) => {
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
    await toFlight();
    for (let i = 0; i < 80 && intro(); i++) {
      await userEvent.keyboard("{ArrowDown}");
      await pause(60);
    }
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
    await waitFor(() => expect(id("intro-loading")).toHaveAttribute("data-still", "true"));
    await open();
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
  await open();
  await waitFor(() => expect(id("intro-search")).toHaveFocus(), { timeout: 3000 });
  await expect(inert()).toEqual({ header: true, "main#main": true, footer: true, '[data-testid="intro"]': false });
  for (const shift of [false, true]) {
    const seen = await stops(shift);
    await expect(seen.filter((x) => x.startsWith("밖:"))).toEqual([]);
    await expect(seen).toEqual(expect.arrayContaining(["intro-skip", "intro-search", "intro-chip"]));
  }
  await userEvent.click(document.querySelectorAll<HTMLElement>('[data-testid="intro-chip"]')[0]);
  await waitFor(() => expect(id("intro-budget")).toHaveFocus(), { timeout: 5000 });
  for (const shift of [false, true]) await expect((await stops(shift)).filter((x) => x.startsWith("밖:"))).toEqual([]);
  await keyboard.keyboard("{Escape}");
  await waitFor(() => expect(intro()).toBeNull(), { timeout: 5000 });
  await expect(JSON.parse(localStorage.getItem("flapfx:picked") ?? "null")).toMatchObject({ country: "JPN" });
  await waitFor(() => expect(document.activeElement?.matches('main#main, [data-testid="home-hero"] form.hp-ask input')).toBe(true), { timeout: 5000 });
  await expect(inert()).toEqual({ header: false, "main#main": false, footer: false, '[data-testid="intro"]': "없음" });
  await expect(document.documentElement.style.overflow).not.toBe("hidden");
};
export const Trap: Story = { name: "열린 동안 Tab 은 인트로 안 · 뒤 화면 inert · Esc 로 닫힘 (움직임 기본)", beforeEach: fullMotion, play: keyboardTrap };
export const TrapReduced: Story = { name: "열린 동안 Tab 은 인트로 안 · 뒤 화면 inert · Esc 로 닫힘 (움직임 줄이기)", beforeEach: () => reducedMedia(true), play: keyboardTrap };
