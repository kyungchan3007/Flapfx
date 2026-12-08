// 다른 통화 패널의 날아가는 국기 · 한 줄 답 상자 자리 — e2e currency-fixes 에서 옮김 (작업 0510)
//   국기 움직임은 멈춰 놓고 원하는 시각으로 옮겨 봄 · 주소와 통화는 스토리가 바꿔 다시 그림
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import { setPathname } from "../../mocks/next-navigation";
import { allowMotion, withClock } from "../../../ui/stories/_play/clock";
import { BrowseLayout } from "@/features/currencies/browse/browse-layout";
import { CurrencyDetail } from "@/features/currencies/detail/currency-detail";
import { changes, codes, detailOf, latestAll, signalList } from "../_fixtures/currencies";
import { byId, rect, round } from "../_play/page";
import { at, custom, pixel } from "../_play/viewport";
import { onPath } from "./page";

const SHOW = "story:currency";
/** 오늘 값을 통화마다 다르게 밀어 한 줄 답의 문장 길이를 여러 가지로 */
const SHIFT = [1, 0.78, 0.93, 1.12, 2.3];
function shifted(code: string) {
  const d = detailOf(code);
  const k = SHIFT[codes.indexOf(code) % SHIFT.length]!;
  const rates = d.history.data.rates.map((r, i, all) => (i === all.length - 1 ? { ...r, baseRate: r.baseRate * k } : r));
  return { ...d, rate: { ...d.rate, baseRate: d.rate.baseRate * k }, history: { ok: true as const, data: { ...d.history.data, rates } } };
}
type Show = { code: string; fresh?: boolean };
/** fresh = 처음 들어온 것처럼 다시 올림(고른 통화 없음) · 아니면 같은 화면에서 통화만 바뀜(그 통화가 고른 통화) */
function Pages() {
  const [{ code, key }, set] = useState({ code: "USD", key: 0 });
  useEffect(() => {
    const on = (e: Event) => {
      const next = (e as CustomEvent<Show>).detail;
      setPathname(`/currencies/${next.code}`);
      set((s) => ({ code: next.code, key: next.fresh ? s.key + 1 : s.key }));
    };
    window.addEventListener(SHOW, on);
    return () => window.removeEventListener(SHOW, on);
  }, []);
  return (
    <BrowseLayout key={key} latest={{ ok: true, data: latestAll }} signals={{ ok: true, data: signalList }} changes={{ ok: true, data: changes }}>
      <CurrencyDetail {...shifted(code)} />
    </BrowseLayout>
  );
}

const meta = {
  title: "운영/currencies/국기 날기",
  parameters: { layout: "fullscreen" },
  globals: at(1280),
  beforeEach: [onPath("/currencies/USD"), () => allowMotion()],
  render: () => <Pages />,
} satisfies Meta;
export default meta;
type Story = StoryObj;

const doc = () => document.body;
const id = (name: string) => byId(doc(), name);
const frame = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
async function show(code: string, fresh = false) {
  window.dispatchEvent(new CustomEvent<Show>(SHOW, { detail: { code, fresh } }));
  await frame();
}
const order = () => [...id("currency-side-list").querySelectorAll<HTMLElement>('[data-testid="currency-side-row"]')].map((r) => r.dataset.currency!);
const buttonFlags = () => [...id("currency-more").querySelectorAll<HTMLElement>('[data-testid="currency-more-flag"]')].map((f) => f.dataset.currency!);
const flies = () => [...document.querySelectorAll<HTMLElement>("[data-side-fly]")];
const rowFlag = (code: string) => document.querySelector<HTMLElement>(`[data-fly-to="${code}"]`)!;
const rowFlagsShown = () => waitFor(() => expect([...document.querySelectorAll<HTMLElement>("[data-fly-to]")].filter((e) => getComputedStyle(e).opacity === "0").map((e) => e.dataset.flyTo)).toEqual([]));
const inside = (b: DOMRect, o: { left: number; top: number; right: number; bottom: number }, slack = 2) => b.left >= o.left - slack && b.top >= o.top - slack && b.right <= o.right + slack && b.bottom <= o.bottom + slack;
const screen = () => ({ left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight });
/** 패널 · 배경 · 복제본의 움직임 */
const moving = () => document.getAnimations().filter((a) => (a.effect as KeyframeEffect | null)?.target?.closest('[data-testid="currency-sidebar"],[data-testid="currency-backdrop"],[data-side-fly],[data-side-shrink]'));

/** 움직임을 멈추고 0 ~ 1600ms 로 옮기며 적은 뒤 끝까지 보냄 */
function play() {
  const list = moving();
  list.forEach((a) => a.pause());
  const frames: { list: DOMRect; flies: { el: HTMLElement; box: DOMRect }[] }[] = [];
  for (let t = 0; t <= 1600; t += 20) {
    list.forEach((a) => (a.currentTime = t));
    frames.push({ list: rect(document.querySelector("[data-scroll-ok]")!), flies: flies().map((el) => ({ el, box: rect(el) })) });
  }
  list.forEach((a) => a.finish());
  return frames;
}
async function open() {
  id("currency-more").scrollIntoView({ block: "center" });
  await userEvent.click(id("currency-more"));
  await waitFor(() => expect(id("currency-sidebar")).toBeVisible());
}
const opened = async () => {
  await open();
  const frames = play();
  await waitFor(() => expect(flies()).toHaveLength(0));
  return frames;
};
async function close() {
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(moving().length).toBeGreaterThan(0));
  const frames = play();
  await waitFor(() => expect(id("currency-sidebar")).not.toBeVisible(), { timeout: 4000 });
  await expect(flies()).toHaveLength(0);
  return frames;
}
const checkOnScreen = async (frames: ReturnType<typeof play>) => {
  for (const f of frames) for (const b of f.flies) await expect(inside(b.box, screen(), 1)).toBe(true);
};
/** 복제본마다 마지막으로 보인 프레임 */
const ends = (frames: ReturnType<typeof play>) => {
  const out = new Map<HTMLElement, { list: DOMRect; box: DOMRect }>();
  for (const f of frames) for (const b of f.flies) out.set(b.el, { list: f.list, box: b.box });
  return [...out.values()];
};

export const FromLast: Story = {
  name: "목록 맨 끝 통화에서 열어도 국기가 화면 · 사이드바 밖으로 빠지지 않음",
  play: async () => {
    await show(order().at(-1)!, true);
    const flags = buttonFlags();
    await expect(flags.length).toBeGreaterThan(1);
    const frames = await opened();
    await checkOnScreen(frames);
    const box = rect(document.querySelector("[data-scroll-ok]")!);
    const seen = flags.filter((c) => inside(rect(rowFlag(c)), box, 1)).length;
    await expect(Math.max(...frames.map((f) => f.flies.length))).toBeLessThanOrEqual(seen);
    for (const e of ends(frames)) await expect(inside(e.box, e.list, 3)).toBe(true);
    await rowFlagsShown();
  },
};

export const LandsOnRow: Story = {
  name: "고른 통화 국기 하나가 날아가 그 줄 국기 자리에 앉음",
  play: async () => {
    const code = order().filter((c) => c !== "USD").at(-2)!;
    await show(code);
    await expect(buttonFlags()).toEqual([code]);
    const frames = await opened();
    const done = ends(frames);
    await expect(done.length).toBe(1);
    const row = rect(rowFlag(code));
    await expect(inside(row, rect(document.querySelector("[data-scroll-ok]")!), 2)).toBe(true);
    await expect(Math.abs(done[0]!.box.left - row.left)).toBeLessThanOrEqual(6);
    await expect(Math.abs(done[0]!.box.top - row.top)).toBeLessThanOrEqual(6);
    await rowFlagsShown();
  },
};

/** 열기 — 다시 열기를 막는 타이머(720ms)가 가짜 시계에 걸리게 해 실제 시간을 기다리지 않고 앞당겨 풂 */
async function openedByClock() {
  id("currency-more").scrollIntoView({ block: "center" });
  await withClock(async (clock) => {
    id("currency-more").click();
    await clock.advance(800);
  });
  await waitFor(() => expect(id("currency-sidebar")).toBeVisible());
  moving().forEach((a) => a.finish());
  await waitFor(() => expect(flies()).toHaveLength(0));
}
export const Closing: Story = {
  name: "닫을 때 — 보이는 줄에서만 돌아가고 목록 밖 줄이면 날지 않음",
  play: async () => {
    const code = order().filter((c) => c !== "USD").at(-1)!;
    await show(code);
    await openedByClock();
    // 줄이 보이는 채로 닫기 — 처음 자리는 목록 안
    const seen = await close();
    await checkOnScreen(seen);
    const first = seen.find((f) => f.flies.length > 0)!;
    await expect(first.flies).toHaveLength(1);
    await expect(inside(first.flies[0]!.box, first.list, 3)).toBe(true);
    await rowFlagsShown();
    // 줄을 목록 보이는 범위 밖으로 두고 닫기
    await waitFor(() => expect(id("currency-more")).toHaveAttribute("aria-expanded", "false"));
    await openedByClock();
    id("currency-side-list").scrollTop = 0;
    await expect(inside(rect(rowFlag(code)), rect(id("currency-side-list")), 1)).toBe(false);
    const hidden = await close();
    await expect(hidden.flatMap((f) => f.flies)).toHaveLength(0);
    await rowFlagsShown();
  },
};

const sheet: NonNullable<Story["play"]> = async () => {
  await show(order().at(-1)!, true);
  const frames = await opened();
  await expect(frames.flatMap((f) => f.flies)).toHaveLength(0);
  await rowFlagsShown();
  await expect(document.querySelector('[data-testid="currency-side-row"]')).toBeVisible();
  await expect((await close()).flatMap((f) => f.flies)).toHaveLength(0);
};
export const Sheet390: Story = { name: "시트 폭 390 — 날아가는 국기 없음", ...custom(390, 844), play: sheet };
export const Sheet900: Story = { name: "시트 폭 900 — 날아가는 국기 없음", ...custom(900, 800), play: sheet };

/** 한 줄 답 상자 높이 · 문장 줄 수 · 상자에서 1년 최저 · 최고 카드까지 거리 */
const answer = () => {
  const box = id("currency-answer");
  const text = box.querySelectorAll("p")[1]!;
  return { code: "", height: round(rect(box).height), lines: Math.round(rect(text).height / parseFloat(getComputedStyle(text).lineHeight)), card: round(rect(id("route-card")).top - rect(box).top), length: text.textContent!.length };
};
const steady: NonNullable<Story["play"]> = async () => {
  await document.fonts.ready;
  const seen: ReturnType<typeof answer>[] = [];
  for (const code of codes) {
    await show(code);
    if (!document.querySelector('[data-testid="currency-answer"]')) continue;
    seen.push({ ...answer(), code });
  }
  await expect(seen.length).toBeGreaterThan(5);
  await expect(new Set(seen.map((s) => s.length)).size).toBeGreaterThan(1);
  for (const s of seen) await expect([s.code, s.height, s.card, s.lines]).toEqual([s.code, seen[0]!.height, seen[0]!.card, 1]);
};
export const AnswerBox: Story = { name: "통화를 바꿔도 한 줄 답 상자 높이 · 아래 카드 자리 그대로 · 한 줄", play: steady };
export const AnswerBoxPhone: Story = { name: "휴대폰 · 한 줄 답 상자 자리 그대로", ...pixel, play: steady };
