// 기본 hero 고르기 — 탑승권 넘김 · 숫자 칸. e2e home-pick 에서 옮김 (작업 0510)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { fullMotion } from "../_play/motion";
import { byId } from "../_play/page";
import { at } from "../_play/viewport";
import { HomePage, onDefaultHero } from "./page";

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
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
const settle = async () => {
  await waitFor(() => expect(front()).toBeTruthy(), { timeout: 5000 });
  await waitFor(() => expect(passes().filter((e) => e.dataset.s === "out")).toHaveLength(0), { timeout: 5000 });
};
const ready = async () => {
  await waitFor(() => expect(id("home-hero")).toBeVisible());
  await document.fonts.ready;
  await settle();
};
const search = async (q: string) => {
  await userEvent.clear(id("hero-search"));
  await userEvent.type(id("hero-search"), `${q}{Enter}`);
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
      await userEvent.click(chip(city));
      await waitFor(() => expect(front()).toBe(city), { timeout: 4000 });
      await pause(1000);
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
    await userEvent.click(chip("방콕"));
    await userEvent.click(chip("다낭"));
    await waitFor(() => expect(front()).toBe("다낭"), { timeout: 5000 });
    await pause(1500);
    await expect(front()).toBe("다낭");
    const cities = passes().map((e) => e.dataset.city);
    await expect(new Set(cities).size).toBe(cities.length);
  },
};

type Sample = { out: boolean; zero: string[]; stack: { city: string; op: number }[] };

/** 50ms 마다 탑승권 묶음 가운데 점에 겹친 장을 위에서 아래로 적음 */
function sample() {
  const hit = document.head.appendChild(document.createElement("style"));
  hit.textContent = ".hp-passes, .hp-pass { pointer-events: auto !important; }";
  const rows: Sample[] = [];
  const timer = setInterval(() => {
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
    rows.push({ out: passes().some((e) => e.dataset.s === "out"), zero: passes().filter((e) => e.dataset.s === "0").map((e) => e.dataset.city!), stack });
  }, 50);
  return () => {
    clearInterval(timer);
    hit.remove();
    return rows;
  };
}

/** 한 번 고르는 동안 원래 1번 장이 맨 앞으로 드러나지 않음 */
async function pickClean(target: string, pick: () => Promise<void>) {
  await settle();
  const a = front()!;
  if (a === target) return false;
  const why = `${a} · ${cityAt("1")} → ${target}`;
  const seen = record();
  const stop = sample();
  await pick();
  await waitFor(() => expect(front()).toBe(target), { timeout: 4000 });
  await settle();
  const samples = stop();
  seen.stop();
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

// 네 칩의 맨 앞 → 고른 곳 12가지 짝을 모두 지남 (한 스토리가 제한 시간을 넘지 않게 둘로 나눔)
const route = (cities: string[]) => async () => {
  await ready();
  await userEvent.click(chip(cities[0]));
  await waitFor(() => expect(front()).toBe(cities[0]), { timeout: 5000 });
  for (const city of cities.slice(1)) await expect(await pickClean(city, () => userEvent.click(chip(city)))).toBe(true);
};
export const CoverFirst: Story = {
  name: "칩 순서 앞 여섯 짝 · 1번 장이 드러나지 않음",
  beforeEach: fullMotion,
  play: route(["도쿄", "방콕", "도쿄", "다낭", "도쿄", "파리", "방콕"]),
};
export const CoverSecond: Story = {
  name: "칩 순서 뒤 여섯 짝 · 1번 장이 드러나지 않음",
  beforeEach: fullMotion,
  play: route(["방콕", "다낭", "방콕", "파리", "다낭", "파리", "도쿄"]),
};

export const Outside: Story = {
  name: "덱 밖 도시와 칩을 섞어 골라도 같은 규칙",
  beforeEach: fullMotion,
  play: async () => {
    await ready();
    for (const [city, typed] of [["오사카", true], ["도쿄", false], ["뉴델리", true], ["뭄바이", true], ["다낭", false], ["오사카", true], ["방콕", false]] as const)
      await pickClean(city, () => (typed ? search(city) : userEvent.click(chip(city))));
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
