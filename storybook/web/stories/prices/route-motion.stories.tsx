// 물가 노선 · 예산 계산의 동작 · 움직임 — e2e prices-redesign · prices-route · prices-route-mobile · prices-tiles · route-tabs 에서 옮김 (작업 0510)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { PricePage } from "@/features/prices/price-page";
import { levels, side, signalsOk } from "../_fixtures/prices";
import { fullMotion, reducedMedia } from "../_play/motion";
import { byId, rect } from "../_play/page";
import { at, custom } from "../_play/viewport";
import { Prices, onPrices } from "./page";

const meta = {
  title: "운영/prices/움직임 · 계산",
  parameters: { layout: "fullscreen" },
  globals: at(1280),
  beforeEach: onPrices("/prices"),
  render: () => <Prices />,
} satisfies Meta;
export default meta;

type Story = StoryObj;

const id = (name: string) => byId(document.body, name);
const all = (name: string) => [...document.querySelectorAll<HTMLElement>(`[data-testid="${name}"]`)];
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
const ready = async () => {
  await waitFor(() => expect(id("route-section")).toBeVisible());
  await document.fonts.ready;
};
const num = (s: string) => Number(s.replace(/[^\d.]/g, ""));
const countUp = () => byId(id("budget-total"), "count-up");
/** 저절로 켜지는 앞선 설정과 함께 */
const also = (more: () => () => void) => () => {
  const back = [onPrices("/prices")(), more()];
  return () => back.reverse().forEach((f) => f());
};

export const Budget: Story = {
  name: "예산 계산 — 하루 × 일수 = 전체 · 틀린 입력은 이유",
  play: async () => {
    await ready();
    const card = id("budget");
    const [amount, days] = [...card.querySelectorAll<HTMLInputElement>("input")];
    const fill = async (input: HTMLInputElement, value: string) => {
      await userEvent.clear(input);
      await userEvent.type(input, value);
    };
    await fill(amount, "100,000");
    await fill(days, "4");
    const day = num(id("budget-day").innerText);
    await expect(day).toBeGreaterThan(0);
    await waitFor(() => expect(num(countUp().dataset.final!)).toBe(day * 4));
    await fill(days, "2");
    await waitFor(() => expect(num(countUp().dataset.final!)).toBe(day * 2));
    // 한도(365)를 넘기는 글자는 받지 않고 안내
    await userEvent.type(days, "55");
    await userEvent.type(days, "5");
    await expect(num(days.value)).toBeLessThanOrEqual(365);
    await expect(card).toHaveTextContent("최대 365까지");
    await fill(days, "0");
    await expect(card).toHaveTextContent("일수는 1 ~ 365일");
    await expect(card).toHaveTextContent("여행 하루 예산");
    await expect(document.querySelectorAll("#budget")).toHaveLength(1);
  },
};

export const CountStill: Story = {
  name: "움직임 줄이기 — 예산 합계는 처음부터 최종 값",
  beforeEach: also(() => reducedMedia(true)),
  play: async () => {
    await ready();
    await expect(countUp().textContent).toBe(countUp().dataset.final);
  },
};

export const CountMoving: Story = {
  name: "움직임 켜짐 — 예산 합계는 끝나면 최종 값",
  beforeEach: also(fullMotion),
  play: async () => {
    await ready();
    countUp().scrollIntoView({ block: "center" });
    await pause(2000);
    await expect(countUp().textContent).toBe(countUp().dataset.final);
  },
};

export const Bars: Story = {
  name: "390 · 가는 막대는 값에 비례 · 설명 한 줄",
  ...custom(390, 844),
  play: async () => {
    await ready();
    id("route-list").scrollIntoView({ block: "center" });
    await expect(id("route-list")).toHaveTextContent("가는 막대의 세로 선이 한국(100)입니다");
    const bars = () =>
      all("route-row-item").flatMap((li) => {
        const track = li.querySelector<HTMLElement>("div.relative.mb-3");
        const fill = track?.querySelector("b");
        const value = Number(li.querySelector<HTMLElement>('[data-testid="route-row"]')?.dataset.value);
        return track && fill ? [{ value, off: Math.abs(rect(fill).width / rect(track).width - Math.min(1, value / 120)) }] : [];
      });
    await expect(bars().length).toBeGreaterThan(0);
    await waitFor(() => expect(bars().filter((b) => b.off > 0.02)).toEqual([]), { timeout: 3000 });
  },
};

const stops = () => all("route-stop");
const press = (stop: HTMLElement) => userEvent.click(stop.querySelector("button")!);
const planeX = () => rect(id("route-plane")).left + rect(id("route-plane")).width / 2;

// 한국보다 싼 나라를 모두 같은 값으로 — 값이 같은 이웃 나라가 반드시 생김
const flat = { ...levels, rows: levels.rows.map((r) => (r.relative < 1 ? { ...r, level: 0.52, relative: 0.52 } : r)) };

export const SameValue: Story = {
  name: "같은 값인 이웃 나라로 옮겨도 비행기는 가만히 · 이름만 바뀜",
  beforeEach: also(fullMotion),
  render: () => <PricePage levels={{ ok: true, data: flat }} signals={signalsOk} side={side} />,
  play: async () => {
    await ready();
    await waitFor(() => expect(stops().length).toBeGreaterThan(2));
    const k = stops().findIndex((s, i, a) => i > 0 && s.dataset.value === a[i - 1].dataset.value);
    await expect(k).toBeGreaterThan(0);
    const name = (i: number) => stops()[i].dataset.name!;
    stops()[k - 1].scrollIntoView({ block: "center" });
    await press(stops()[k - 1]);
    await waitFor(() => expect(id("route-card-name")).toHaveTextContent(name(k - 1)), { timeout: 5000 });
    await pause(1500);
    const before = planeX();
    const flip = () => getComputedStyle(id("route-plane").querySelector("svg") ?? id("route-plane")).transform;
    const flipped = flip();
    await press(stops()[k]);
    for (let i = 0; i < 8; i++) {
      const plane = document.querySelector('[data-testid="route-plane"]');
      if (plane) await expect(Math.abs(planeX() - before)).toBeLessThanOrEqual(1.5);
      await pause(100);
    }
    await waitFor(() => expect(id("route-card-name")).toHaveTextContent(name(k)), { timeout: 5000 });
    await expect(Math.abs(planeX() - before)).toBeLessThanOrEqual(1.5);
    await expect(flip()).toBe(flipped);
  },
};

const geom = () => {
  const value = id("route-card-value");
  return {
    tiles: value.children.length,
    text: [...value.children].map((c) => (c.textContent ?? "").trim()).join(""),
    label: value.getAttribute("aria-label"),
    top: rect(value).top + window.scrollY,
    height: rect(value).height,
    pct: rect(id("route-card-pct")).left,
  };
};
/** 남은 움직임을 끝낸 뒤 접근성 검사가 돌게 함 */
const finishAll = () => document.getAnimations().forEach((a) => a.effect?.getComputedTiming().iterations !== Infinity && a.finish());
const digits = async () => {
  await ready();
  await waitFor(() => expect(stops().length).toBeGreaterThan(2));
  const values = stops().map((s) => Number(s.dataset.value));
  const two = values.findIndex((v) => v < 100);
  const three = values.findIndex((v) => v >= 100);
  await expect(two).toBeGreaterThanOrEqual(0);
  await expect(three).toBeGreaterThanOrEqual(0);
  id("route-stage").scrollIntoView({ block: "center" });
  return { values, two, three };
};

export const Tiles: Story = {
  name: "두 자리 ↔ 세 자리 — 칸이 늘고 줄며 끝까지 굴러가고 옆 칸 · 값 줄이 안 밀림",
  beforeEach: also(fullMotion),
  play: async () => {
    const { values, two, three } = await digits();
    await press(stops()[two]);
    await waitFor(() => expect(geom().text).toBe(String(values[two])), { timeout: 5000 });
    await pause(500);
    const base = geom();
    const same = async (g: ReturnType<typeof geom>) => {
      await expect(Math.abs(g.pct - base.pct)).toBeLessThanOrEqual(0.5);
      await expect(Math.abs(g.height - base.height)).toBeLessThanOrEqual(1);
      await expect(Math.abs(g.top - base.top)).toBeLessThanOrEqual(1);
    };
    for (const to of [three, two]) {
      await press(stops()[to]);
      for (let i = 0; i < 15; i++) {
        const g = geom();
        await same(g);
        await expect(g.tiles).toBeGreaterThanOrEqual(2);
        await expect(g.tiles).toBeLessThanOrEqual(3);
        await pause(100);
      }
      await waitFor(() => expect(geom().text).toBe(String(values[to])), { timeout: 5000 });
      await expect(geom().tiles).toBe(String(values[to]).length);
      await expect(geom().label).toBe(`물가 ${values[to]} (한국 100)`);
      await same(geom());
    }
  },
};

export const TilesTwice: Story = {
  name: "연속으로 빠르게 두 번 눌러도 마지막 값의 칸 수 · 글자",
  beforeEach: also(fullMotion),
  play: async () => {
    const { values, two, three } = await digits();
    await press(stops()[three]);
    await press(stops()[two]);
    const want = `${String(values[two]).length}:${values[two]}`;
    await waitFor(() => expect(`${geom().tiles}:${geom().text}`).toBe(want), { timeout: 8000 });
    await pause(600);
    await expect(geom().tiles).toBe(String(values[two]).length);
    await pause(600);
    finishAll();
  },
};

const tab = (key: string) => document.querySelector<HTMLElement>(`[data-testid="route-tab"][data-tab="${key}"]`)!;
const choose = async (key: string) => {
  await userEvent.click(tab(key));
  await waitFor(() => expect(tab(key)).toHaveAttribute("aria-selected", "true"));
};
/** 골라진 정거장 표시와 비행기의 가로 거리 */
const planeOff = () => {
  const active = stops().find((s) => s.dataset.active === "true")!;
  const mark = active.dataset.country === "KR" ? id("route-kr-tag") : document.querySelector<HTMLElement>(`[data-testid="route-pin"][data-country="${active.dataset.country}"]`)!;
  return Math.abs(planeX() - (rect(mark).left + rect(mark).width / 2));
};

export const TabStill: Story = {
  name: "움직임 줄이기 — 탭을 바꾸면 움직임 없이 바로 비행기가 제자리",
  beforeEach: also(() => reducedMedia(true)),
  play: async () => {
    await ready();
    await choose("eu");
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const running = document.getAnimations().filter((a) => {
      const t = a.effect?.getComputedTiming();
      return !!t && Number(t.duration) > 1 && t.iterations !== Infinity && a.playState === "running";
    });
    await expect(running).toHaveLength(0);
    await expect(planeOff()).toBeLessThan(8);
  },
};

export const TabMoving: Story = {
  name: "움직임 켜짐 — 탭을 바꾸면 3초 안에 핀이 모두 보이고 비행기가 고른 정거장 위",
  beforeEach: also(fullMotion),
  play: async () => {
    await ready();
    id("route-stage").scrollIntoView({ block: "center" });
    await choose("sea");
    const n = stops().length - 1;
    await expect(all("route-pin")).toHaveLength(n);
    await waitFor(() => expect(all("route-pin").filter((e) => Number(getComputedStyle(e).opacity) > 0)).toHaveLength(n), { timeout: 3000 });
    await waitFor(() => expect(planeOff()).toBeLessThan(8), { timeout: 3000 });
  },
};
