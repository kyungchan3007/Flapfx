// 기본 hero 고르기 — 탑승권 넘김 · 숫자 칸. e2e home-pick 에서 옮김 (작업 0510)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { fullMotion } from "../_play/motion";
import { byId } from "../_play/page";
import { at } from "../_play/viewport";
import { HomePage, onDefaultHero } from "./page";
import { withClock } from "../../../ui/stories/_play/clock";

const meta = {
  title: "운영/home/고르기",
  parameters: { layout: "fullscreen" },
  globals: at(1280),
  beforeEach: onDefaultHero,
  render: () => <HomePage />,
} satisfies Meta;
export default meta;

type Story = StoryObj;

const id = (name: string) => byId(document.body, name);
const passes = () => [...document.querySelectorAll<HTMLElement>('[data-testid="hero-pass"]')];
const cityAt = (slot: string) => passes().find((e) => e.dataset.s === slot)?.dataset.city;
const front = () => cityAt("0");
const chip = (city: string) => [...document.querySelectorAll<HTMLElement>('[data-testid="hero-chip"]')].find((e) => e.textContent!.includes(city))!;
/** 누른 뒤의 넘김 타이머를 가짜 시계로 — 실제 시간은 기다리지 않음 */
const clickAndRun = (ms: number, ...cities: string[]) =>
  withClock(async (clock) => {
    for (const city of cities) chip(city).click();
    await clock.advance(ms, undefined, 100);
  });
const settle = async () => {
  await waitFor(() => expect(front()).toBeTruthy());
  await waitFor(() => expect(passes().filter((e) => e.dataset.s === "out")).toHaveLength(0));
};
const ready = async () => {
  await waitFor(() => expect(id("home-hero")).toBeVisible());
  await document.fonts.ready;
  await settle();
};
/** 장의 자리(data-s)가 바뀔 때마다 모든 장의 자리를 적음 */
function record() {
  const log: Record<string, string>[] = [];
  const outs: string[] = [];
  const watch = new MutationObserver((changes) => {
    for (const m of changes) {
      const el = m.target as HTMLElement;
      if (el.dataset.s === "out") outs.push(el.dataset.city!);
    }
    log.push(Object.fromEntries(passes().map((e) => [e.dataset.city!, e.dataset.s!])));
  });
  watch.observe(document.body, { attributes: true, subtree: true, attributeFilter: ["data-s"] });
  return { log, outs, stop: () => watch.disconnect() };
}

export const OnceEach: Story = {
  name: "칩을 누를 때마다 맨 앞 장이 한 번만 사라지고 그 도시가 맨 앞",
  beforeEach: fullMotion,
  play: async () => {
    await ready();
    let picked = 0;
    for (const city of ["도쿄", "방콕", "다낭"]) {
      await settle();
      const before = front()!;
      if (before === city) continue;
      const seen = record();
      await clickAndRun(2000, city);
      seen.stop();
      await expect(seen.outs).toEqual([before]);
      await expect(front()).toBe(city);
      picked++;
    }
    await expect(picked).toBeGreaterThanOrEqual(2);
  },
};

export const LastWins: Story = {
  name: "넘김 중 연달아 누르면 마지막 것만 · 장은 도시당 한 장",
  beforeEach: fullMotion,
  play: async () => {
    await ready();
    await clickAndRun(3000, "방콕", "다낭");
    await expect(front()).toBe("다낭");
    const cities = passes().map((e) => e.dataset.city);
    await expect(new Set(cities).size).toBe(cities.length);
  },
};

type Sample = { out: boolean; zero: string[]; stack: { city: string; op: number }[] };

const passAnimations = () => document.getAnimations().filter((x) => (x.effect as KeyframeEffect | null)?.target?.closest(".hp-passes") && x.effect!.getComputedTiming().endTime !== Infinity);

/** 지금 탑승권 묶음 가운데 점에 겹친 장을 위에서 아래로 */
function shot(): Sample {
  const box = document.querySelector(".hp-float")!;
  let f = box.getBoundingClientRect();
  const cy = f.top + f.height / 2;
  if (cy < 0 || cy > innerHeight) {
    window.scrollBy(0, cy - innerHeight / 2);
    f = box.getBoundingClientRect();
  }
  const stack = document
    .elementsFromPoint(f.left + f.width / 2, f.top + f.height / 2)
    .map((e) => e.closest<HTMLElement>('[data-testid="hero-pass"]'))
    .filter((e, i, a): e is HTMLElement => !!e && a.indexOf(e) === i)
    .map((e) => ({ city: e.dataset.city!, op: parseFloat(getComputedStyle(e).opacity) }));
  return { out: passes().some((e) => e.dataset.s === "out"), zero: passes().filter((e) => e.dataset.s === "0").map((e) => e.dataset.city!), stack };
}

/**
 * 고른 뒤 가짜 시간을 50ms 씩 밀며 걸음마다 겹침을 적음 — 기계 속도와 상관없이 같은 걸음
 *   CSS 전환은 가짜 시계를 따르지 않아 같은 시간으로 맞춤 · paint() 는 시간을 재지 않고 스타일 적용만 넘김
 */
async function sampled(target: string, pick: () => void) {
  const hit = document.head.appendChild(document.createElement("style"));
  hit.textContent = ".hp-passes, .hp-pass { pointer-events: auto !important; }";
  const rows: Sample[] = [];
  try {
    await withClock(async (clock) => {
      const born = new Map<Animation, number>();
      pick();
      for (let t = 0; t < 4000; t += 50) {
        await clock.tick(50);
        await clock.paint();
        for (const x of passAnimations()) {
          if (!born.has(x)) born.set(x, clock.elapsed());
          x.pause();
          x.currentTime = clock.elapsed() - born.get(x)!;
        }
        rows.push(shot());
        if (front() === target && !rows.at(-1)!.out) break;
      }
      passAnimations().forEach((x) => x.finish());
      await clock.paint();
    });
  } finally {
    hit.remove();
  }
  return rows;
}

/** 한 번 고르는 동안 원래 1번 장이 맨 앞으로 드러나지 않음 */
async function pickClean(target: string, pick: () => void) {
  const a = front()!;
  if (a === target) return false;
  const why = `${a} · ${cityAt("1")} → ${target}`;
  const seen = record();
  const samples = await sampled(target, pick);
  seen.stop();
  await expect(front(), why).toBe(target);
  await expect(passes().filter((e) => e.dataset.s === "out"), why).toHaveLength(0);
  const leaving = seen.log.find((m) => m[a] === "out");
  await expect(["1", "next"], why).toContain(leaving?.[target]);
  const zeros = [...seen.log.flatMap((m) => Object.keys(m).filter((c) => m[c] === "0")), ...samples.flatMap((s) => s.zero)];
  await expect(zeros.filter((c) => c !== a && c !== target), why).toEqual([]);
  await expect(seen.log.at(-1)?.[target], why).toBe("0");
  const during = samples.filter((s) => s.out);
  await expect(during.length, why).toBeGreaterThanOrEqual(4);
  const tops = during.map((s) => s.stack.find((x) => x.city !== a && x.op > 0.05)?.city);
  await expect(tops.filter((c) => c !== target), why).toEqual([]);
  return true;
}

// 네 칩의 모든 순서(24가지) — 한 스토리가 제한 시간(15초)을 넘지 않게 첫 칩별 · 두 순서씩 나눔(열둘)
const CHIPS = ["도쿄", "방콕", "다낭", "타이베이"];
const perms = (list: string[]): string[][] => (list.length < 2 ? [list] : list.flatMap((c) => perms(list.filter((x) => x !== c)).map((rest) => [c, ...rest])));
const orders = (first: string, part: 0 | 1 | 2): NonNullable<Story["play"]> => async () => {
  await ready();
  const list = perms(CHIPS).filter((o) => o[0] === first).slice(part * 2, part * 2 + 2);
  await expect(list).toHaveLength(2);
  for (const order of list) for (const city of order) await pickClean(city, () => chip(city).click());
  await expect(front()).toBe(list.at(-1)!.at(-1));
};
export const OrdersTokyo1: Story = { name: "도쿄부터 앞 두 순서 · 1번 장이 드러나지 않음", beforeEach: fullMotion, play: orders("도쿄", 0) };
export const OrdersTokyo2: Story = { name: "도쿄부터 가운데 두 순서 · 1번 장이 드러나지 않음", beforeEach: fullMotion, play: orders("도쿄", 1) };
export const OrdersTokyo3: Story = { name: "도쿄부터 뒤 두 순서 · 1번 장이 드러나지 않음", beforeEach: fullMotion, play: orders("도쿄", 2) };
export const OrdersBangkok1: Story = { name: "방콕부터 앞 두 순서 · 1번 장이 드러나지 않음", beforeEach: fullMotion, play: orders("방콕", 0) };
export const OrdersBangkok2: Story = { name: "방콕부터 가운데 두 순서 · 1번 장이 드러나지 않음", beforeEach: fullMotion, play: orders("방콕", 1) };
export const OrdersBangkok3: Story = { name: "방콕부터 뒤 두 순서 · 1번 장이 드러나지 않음", beforeEach: fullMotion, play: orders("방콕", 2) };
export const OrdersDanang1: Story = { name: "다낭부터 앞 두 순서 · 1번 장이 드러나지 않음", beforeEach: fullMotion, play: orders("다낭", 0) };
export const OrdersDanang2: Story = { name: "다낭부터 가운데 두 순서 · 1번 장이 드러나지 않음", beforeEach: fullMotion, play: orders("다낭", 1) };
export const OrdersDanang3: Story = { name: "다낭부터 뒤 두 순서 · 1번 장이 드러나지 않음", beforeEach: fullMotion, play: orders("다낭", 2) };
export const OrdersTaipei1: Story = { name: "타이베이부터 앞 두 순서 · 1번 장이 드러나지 않음", beforeEach: fullMotion, play: orders("타이베이", 0) };
export const OrdersTaipei2: Story = { name: "타이베이부터 가운데 두 순서 · 1번 장이 드러나지 않음", beforeEach: fullMotion, play: orders("타이베이", 1) };
export const OrdersTaipei3: Story = { name: "타이베이부터 뒤 두 순서 · 1번 장이 드러나지 않음", beforeEach: fullMotion, play: orders("타이베이", 2) };

export const Outside: Story = {
  name: "덱 밖 도시와 칩을 섞어 골라도 같은 규칙",
  beforeEach: fullMotion,
  play: async () => {
    await ready();
    for (const [city, typed] of [["오사카", true], ["도쿄", false], ["뉴델리", true], ["뭄바이", true], ["다낭", false], ["오사카", true], ["방콕", false]] as const)
    {
      if (typed) {
        // 글자는 시계 밖에서 실제로 치고, 넘김 타이머가 걸리는 제출만 가짜 시계 안에서
        await userEvent.clear(id("hero-search"));
        await userEvent.type(id("hero-search"), city);
      }
      await pickClean(city, () => (typed ? (id("hero-search") as HTMLInputElement).form!.requestSubmit() : chip(city).click()));
    }
    await expect(front()).toBe("방콕");
  },
};

const text = (name: string) => id(name).textContent!.trim();

export const FollowsFront: Story = {
  name: "안 골랐을 때 숫자 칸은 맨 앞 탑승권 도시 · 빈 칸 없음",
  play: async () => {
    await ready();
    await expect(id("hero-facts")).toBeVisible();
    await expect(id("hero-facts-title")).toHaveTextContent(front()!);
    await expect(document.querySelector('[data-testid="hero-facts-mine"]')).toBeNull();
    for (const name of ["hero-fact-rate", "hero-fact-tenk", "hero-fact-price", "hero-fact-position"]) await expect(text(name), name).not.toBe("");
    await expect(id("hero-fact-bar")).toHaveAttribute("role", "img");
    await expect(text("hero-fact-rate")).toMatch(/\d|^-$/);
  },
};

export const Tokyo: Story = {
  name: "도쿄 숫자 칸 · 환율 원 · 1만원이면 엔 · 90일 위치 · 나라 링크",
  play: async () => {
    await ready();
    await userEvent.click(chip("도쿄"));
    await waitFor(() => expect(id("hero-facts-title")).toHaveTextContent("일본 도쿄"));
    await expect(text("hero-fact-rate")).toMatch(/\d[\d,.]*원/);
    await expect(text("hero-fact-rate")).toContain("1엔");
    await expect(text("hero-fact-tenk")).toMatch(/\d[\d,]*\s*엔/);
    await expect(id("hero-fact-position")).toHaveTextContent("90일 중");
    await expect(id("hero-fact-link").getAttribute("href")).toMatch(/\/(prices|currencies)\//);
  },
};
