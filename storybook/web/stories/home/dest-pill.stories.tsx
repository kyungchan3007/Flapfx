// 홈 도착지 카드 — 요약 알약에서 카드로 펼치기. e2e home-pill 에서 옮김 (작업 0510)
//   카드를 신호로 올려 첫 그림부터 멈춘 시계로 한 프레임씩 돌림 · 보이는 틀(::before) 높이 · 모서리와 줄 · 점 · 금액 · 신호 글을 읽음
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { expect } from "storybook/test";
import { destinationRows } from "@/features/home/common/destinations";
import { DestinationTable } from "@/features/home/destinations/destination-table";
import { allowMotion, type Clock, withClock } from "../../../ui/stories/_play/clock";
import { cssMotion } from "../_play/motion";
import { at, pixel } from "../_play/viewport";

const DEST = [
  { id: "tokyo", name: "도쿄", currency: "JPY", country: "JPN" },
  { id: "newyork", name: "뉴욕", currency: "USD", country: "USA" },
  { id: "paris", name: "파리", currency: "EUR", country: "FRA" },
  { id: "bangkok", name: "방콕", currency: "THB", country: "THA" },
];
const RATES = [
  { currency: "JPY", unit: 100, baseRate: 835.23 },
  { currency: "USD", unit: 1, baseRate: 1331.1 },
  { currency: "EUR", unit: 1, baseRate: 1460.68 },
  { currency: "THB", unit: 1, baseRate: 39.18 },
];
// 방콕은 중간값 없음 — 금액이 세지 않고 오늘 값 그대로
const SIGNALS = [
  { currency: "JPY", signal: "cheap" as const, reason: "ok", percentile: 0.12, median: 9.1 },
  { currency: "USD", signal: "expensive" as const, reason: "ok", percentile: 0.9, median: 1228.5 },
  { currency: "EUR", signal: "cheap" as const, reason: "ok", percentile: 0.2, median: 1590.4 },
  { currency: "THB", signal: "normal" as const, reason: "ok", percentile: 0.5 },
];
const rows = destinationRows(SIGNALS, RATES, DEST);
const MOUNT = "story:mount-card";

/** 시계를 멈춘 뒤에 카드를 올림 — below: 카드 위에 둘 빈 높이 */
function Later({ below }: { below: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const show = () => setOn(true);
    window.addEventListener(MOUNT, show);
    return () => window.removeEventListener(MOUNT, show);
  }, []);
  return (
    <div className="bg-surface px-4 text-fg">
      <div style={{ height: below }} />
      {on && <DestinationTable rows={rows} />}
      <div style={{ height: "1200px" }} />
    </div>
  );
}

const meta = {
  title: "운영/home/도착지 알약",
  parameters: { layout: "fullscreen" },
  globals: at(1280),
  render: () => <Later below="1600px" />,
  beforeEach: ({ parameters }) => {
    window.scrollTo(0, 0);
    // vitest 는 "움직임 줄이기"로 돎 — reduced 스토리만 그대로 둠
    const back = parameters.reduced ? [] : [allowMotion(), cssMotion()];
    return () => {
      back.reverse().forEach((f) => f());
      window.scrollTo(0, 0);
    };
  },
} satisfies Meta;
export default meta;
type Story = StoryObj;

const card = () => document.querySelector<HTMLElement>('[data-testid="dest-list"]')!;
const all = (id: string) => [...card().querySelectorAll<HTMLElement>(`[data-testid="${id}"]`)];
/** 카드까지 곱한 투명도 · 숨김이면 0 */
const seenAt = (el: Element) => {
  if (getComputedStyle(el).visibility === "hidden") return 0;
  let o = 1;
  for (let e: Element | null = el; e && e !== document.body; e = e.parentElement) o *= Number(getComputedStyle(e).opacity);
  return o;
};
function snap(t: number) {
  const el = card();
  const frame = getComputedStyle(el, "::before");
  const pill = el.querySelector<HTMLElement>('[data-testid="dest-pill"]');
  return {
    t,
    state: el.dataset.state!,
    boot: el.hasAttribute("data-boot"),
    h: Math.min(el.getBoundingClientRect().height, parseFloat(frame.height)),
    radius: parseFloat(frame.borderTopLeftRadius),
    pill: pill && pill.getBoundingClientRect().height > 0 ? seenAt(pill) : null,
    rows: all("dest-row").map((r) => {
      const dot = r.querySelector('[data-testid="dest-dot"]')!.getBoundingClientRect();
      const track = r.querySelector('[data-testid="dest-dot"]')!.parentElement!.getBoundingClientRect();
      const status = r.querySelector('[data-testid="dest-status"]')!;
      return { op: seenAt(r), text: r.querySelector('[data-testid="dest-rate"]')!.textContent!, dot: dot.x + dot.width / 2, track, status: seenAt(status) };
    }),
  };
}
type Frame = ReturnType<typeof snap>;
const num = (s: string) => Number(s.replace(/[^\d.]/g, ""));

/** 카드를 올림 — 접기(다음 프레임) 전의 첫 그림 */
async function mount(clock: Clock) {
  window.dispatchEvent(new Event(MOUNT));
  await clock.paint();
}
/** 카드를 올려 알약으로 접힐 때까지 */
async function fold(clock: Clock) {
  await mount(clock);
  await clock.advance(64);
  await clock.paint();
}
/** 카드 윗부분을 화면 높이의 ratio 자리로 올리고, ms 동안 프레임을 적음 (t = 올린 뒤 ms) */
async function scroll(clock: Clock, ratio: number, ms: number) {
  const frames: Frame[] = [snap(0)];
  window.scrollTo(0, window.scrollY + card().getBoundingClientRect().top - window.innerHeight * ratio);
  await clock.paint();
  await clock.advance(ms, (t) => frames.push(snap(t)));
  return frames;
}

const folded: NonNullable<Story["play"]> = async () =>
  withClock(async (clock) => {
    await fold(clock);
    await clock.advance(800);
    const s = snap(0);
    await expect(s.state).toBe("pill");
    await expect(all("dest-pill")).toHaveLength(1);
    // 휴대폰은 보이는 두 곳만 셈 (작업 0642)
    await expect(all("dest-pill-flag")).toHaveLength(window.innerWidth < 640 ? 2 : rows.length);
    await expect(all("dest-pill-text")[0]).toHaveTextContent(window.innerWidth < 640 ? /도착지 2곳 중 \d곳이 최근 90일 중 싼 편/ : "도착지 4곳 중 2곳이 최근 90일 중 싼 편");
    const box = card().getBoundingClientRect();
    const pill = all("dest-pill")[0]!.getBoundingClientRect();
    await expect(s.h).toBeGreaterThanOrEqual(40);
    await expect(s.h).toBeLessThanOrEqual(window.innerWidth < 640 ? 110 : 100);
    await expect(Math.abs(s.h - pill.height)).toBeLessThanOrEqual(16);
    await expect(s.radius).toBeGreaterThanOrEqual(s.h / 2 - 2);
    for (const r of s.rows) await expect(r.op).toBeLessThan(0.05);
    const words = all("dest-pill-text")[0]!.getBoundingClientRect();
    await expect(words.left).toBeGreaterThanOrEqual(box.left - 1);
    await expect(words.right).toBeLessThanOrEqual(box.right + 1);
    await expect(words.bottom).toBeLessThanOrEqual(box.top + s.h + 1);
    for (const f of all("dest-pill-flag")) await expect(f.getBoundingClientRect().right).toBeLessThanOrEqual(box.right + 1);
    await expect(document.documentElement.scrollWidth - window.innerWidth).toBeLessThanOrEqual(1);
  });

export const Folded: Story = { name: "화면 아래의 카드는 알약 — 국기 · 요약 글 · 줄은 안 보임 @design", play: folded };
export const FoldedPhone: Story = { name: "휴대폰 · 화면 아래의 카드는 알약 @design", ...pixel, play: folded };

export const Expand: Story = {
  name: "카드 윗부분이 들어오면 펼침 — 시작 0.5초 안 · 0.7~1.9초에 끝 · 높이 · 모서리가 서서히 @design",
  play: async () =>
    withClock(async (clock) => {
      await fold(clock);
      const pillH = snap(0).h;
      const fr = await scroll(clock, 0.5, 2600);
      const last = fr.at(-1)!;
      await expect(last.state).toBe("final");
      await expect(last.h).toBeGreaterThan(pillH + 150);
      const started = fr.find((f) => f.h > pillH + 3)!.t;
      await expect(started).toBeLessThanOrEqual(500);
      const done = fr.find((f) => f.h >= last.h - 1 && f.state === "final")!.t;
      await expect(done).toBeLessThanOrEqual(1900);
      await expect(done).toBeGreaterThanOrEqual(700);
      const mid = fr.filter((f) => f.h > pillH + 8 && f.h < last.h - 8);
      await expect(mid.length).toBeGreaterThanOrEqual(4);
      await expect(fr.every((f, i) => i === 0 || f.h >= fr[i - 1]!.h - 1)).toBe(true);
      await expect(fr[0]!.radius).toBeGreaterThanOrEqual(pillH / 2 - 2);
      await expect(last.radius).toBeCloseTo(24, 0);
      await expect(mid.some((f) => f.radius > 25 && f.radius < pillH / 2 - 1)).toBe(true);
      await expect(last.pill).toBeNull();
    }),
};

export const Order: Story = {
  name: "줄이 차례로 · 점은 가운데에서 오늘 자리로 · 금액은 같이 · 신호 글은 마지막 @design",
  play: async () =>
    withClock(async (clock) => {
      await fold(clock);
      const fr = await scroll(clock, 0.1, 2800);
      const end = fr.at(-1)!;
      const shown = rows.map((_, i) => fr.find((f) => f.rows[i]!.op > 0.05)!.t);
      await expect(shown.every((t, i) => i === 0 || t >= shown[i - 1]!)).toBe(true);
      const gap = (shown.at(-1)! - shown[0]!) / (rows.length - 1);
      await expect(gap).toBeGreaterThanOrEqual(35);
      await expect(gap).toBeLessThanOrEqual(130);
      let far = 0;
      for (const [i, row] of rows.entries()) {
        const { track, dot: to } = end.rows[i]!;
        const centre = track.x + track.width / 2;
        await expect(Math.abs(fr.find((f) => f.t === shown[i])!.rows[i]!.dot - centre) / track.width).toBeLessThanOrEqual(0.08);
        const arrived = fr.find((f) => f.t > shown[i]! && Math.abs(f.rows[i]!.dot - to) <= 1)!.t;
        if (Math.abs(to - centre) / track.width > 0.15) {
          far++;
          await expect(arrived - shown[i]!).toBeGreaterThanOrEqual(380);
          await expect(arrived - shown[i]!).toBeLessThanOrEqual(1000);
        }
        if (row.rateStart === null) {
          for (const f of fr) if (f.rows[i]!.op > 0.02) await expect(f.rows[i]!.text).toBe(row.rateText);
        } else {
          const counted = fr.find((f) => f.t > shown[i]! && f.rows[i]!.text === row.rateText)!.t;
          const steps = new Set(fr.filter((f) => f.t >= shown[i]! && f.rows[i]!.op > 0.02).map((f) => f.rows[i]!.text)).size;
          await expect(steps).toBeGreaterThanOrEqual(6);
          await expect(Math.abs(counted - arrived)).toBeLessThanOrEqual(220);
        }
        const status = fr.find((f) => f.t >= shown[i]! && f.rows[i]!.status > 0.05)!.t;
        await expect(status).toBeGreaterThanOrEqual(arrived - 60);
      }
      await expect(far).toBeGreaterThanOrEqual(1);
      // final 표시는 눈에 보이는 움직임이 모두 끝난 때
      let changed = 0;
      for (let k = 1; k < fr.length; k++) {
        const [a, b] = [fr[k - 1]!, fr[k]!];
        if (Math.abs(a.h - b.h) > 0.3 || b.rows.some((r, i) => Math.abs(r.op - a.rows[i]!.op) > 0.004 || r.text !== a.rows[i]!.text || Math.abs(r.dot - a.rows[i]!.dot) > 0.3 || Math.abs(r.status - a.rows[i]!.status) > 0.004)) changed = b.t;
      }
      const final = fr.find((f) => f.state === "final")!.t;
      await expect(final - changed).toBeLessThanOrEqual(250);
      await expect(final - changed).toBeGreaterThanOrEqual(-60);
    }),
};

export const Amounts: Story = {
  name: "금액은 90일 중간값에서 오늘 값으로 — 거꾸로 가지 않고 멈추면 오늘 값 @design",
  play: async () =>
    withClock(async (clock) => {
      await fold(clock);
      const fr = await scroll(clock, 0.1, 2800);
      const counted = rows.filter((r) => r.rateStart !== null);
      await expect(counted.length).toBe(3);
      for (const [i, row] of rows.entries()) {
        const el = all("dest-rate")[i]!;
        await expect(el.getAttribute("data-final")).toBe(row.rateText);
        if (row.rateStart === null) {
          await expect(el).not.toHaveAttribute("data-start");
          continue;
        }
        const start = Number(el.getAttribute("data-start"));
        const final = num(row.rateText!);
        await expect((start - final) * (row.position! - 0.5)).toBeLessThanOrEqual(0);
        const seq = fr.filter((f) => f.rows[i]!.op > 0.02).map((f) => num(f.rows[i]!.text));
        await expect(seq.length).toBeGreaterThan(5);
        const dir = Math.sign(final - start);
        await expect(seq.every((v, k) => k === 0 || (v - seq[k - 1]!) * dir >= -0.051)).toBe(true);
        await expect(Math.abs(seq[0]! - start) / start).toBeLessThan(0.05);
        await expect(fr.at(-1)!.rows[i]!.text).toBe(row.rateText);
      }
    }),
};

export const End: Story = {
  name: "끝 모양 — 알약 · 인라인 값 없이 처음 자리 그대로의 카드 @design",
  play: async () =>
    withClock(async (clock) => {
      await mount(clock);
      const places = () => all("dest-row").map((r) => [r.getBoundingClientRect().top + window.scrollY, r.getBoundingClientRect().height]);
      const before = places();
      const height = card().offsetHeight;
      await clock.advance(64);
      await clock.paint();
      await scroll(clock, 0.1, 2800);
      await expect(all("dest-pill")).toHaveLength(0);
      await expect(card().getAttribute("style") ?? "").not.toMatch(/height|overflow|border-radius|--v/);
      await expect(card().offsetHeight).toBe(height);
      const s = snap(0);
      await expect(Math.abs(s.h - height)).toBeLessThanOrEqual(1);
      await expect(s.radius).toBeCloseTo(24, 0);
      for (const [i, p] of places().entries()) {
        await expect(Math.abs(p[0]! - before[i]![0]!)).toBeLessThanOrEqual(1);
        await expect(Math.abs(p[1]! - before[i]![1]!)).toBeLessThanOrEqual(1);
      }
      for (const [i, row] of rows.entries()) {
        await expect(s.rows[i]!.op).toBeGreaterThanOrEqual(0.99);
        await expect(s.rows[i]!.status).toBeGreaterThanOrEqual(0.99);
        await expect(s.rows[i]!.text).toBe(row.rateText);
        await expect(all("dest-dot")[i]!.style.left).toBe(`${row.position! * 100}%`);
      }
    }),
};

export const Once: Story = {
  name: "한 번만 — 위로 갔다 다시 와도 접히지 않음 · 가로 넘침 없음",
  play: async () =>
    withClock(async (clock) => {
      await fold(clock);
      await scroll(clock, 0.1, 2800);
      const height = snap(0).h;
      window.scrollTo(0, 0);
      await clock.paint();
      await clock.advance(600);
      const fr = await scroll(clock, 0.1, 1500);
      for (const f of fr) {
        await expect(f.state).toBe("final");
        await expect(Math.abs(f.h - height)).toBeLessThanOrEqual(1);
        await expect(f.pill).toBeNull();
      }
      await expect(document.documentElement.scrollWidth - window.innerWidth).toBeLessThanOrEqual(1);
    }),
};

/** 처음부터 화면 안 — 첫 그림부터 프레임을 적음 */
async function fromStart(clock: Clock) {
  await mount(clock);
  const frames: Frame[] = [snap(0)];
  for (let t = 16; t <= 3500; t += 16) {
    await clock.tick(16);
    if (t === 16) await clock.paint();
    frames.push(snap(t));
  }
  return frames;
}

export const Visible: Story = {
  name: "처음부터 보이는 카드 — 알약이 1.5초를 넘기지 않고 펼쳐짐 @design",
  render: () => <Later below="0px" />,
  play: async () =>
    withClock(async (clock) => {
      const fr = await fromStart(clock);
      const pill = fr.filter((f) => f.state === "pill");
      await expect(pill.length).toBeGreaterThan(0);
      await expect(pill.at(-1)!.t - pill[0]!.t).toBeLessThanOrEqual(1500);
      await expect(fr.at(-1)!.state).toBe("final");
      await expect(fr.at(-1)!.pill).toBeNull();
    }),
};

export const NoFlash: Story = {
  name: "깜빡임 없음 — 첫 그림부터 알약 · 펼치기 전에는 펼친 카드가 안 보임 @design",
  render: () => <Later below="0px" />,
  play: async () =>
    withClock(async (clock) => {
      const fr = await fromStart(clock);
      const max = 100;
      await expect(fr[0]!.boot).toBe(true);
      await expect(fr.at(-1)!.h).toBeGreaterThan(max + 100);
      await expect(fr[0]!.h).toBeLessThanOrEqual(max);
      await expect(fr[0]!.pill!).toBeGreaterThan(0.9);
      const started = fr.find((f) => f.h > fr[0]!.h + 8)!.t;
      for (const f of fr.filter((x) => x.t < started)) {
        await expect(f.h).toBeLessThanOrEqual(max);
        for (const r of f.rows) await expect(r.op).toBeLessThan(0.05);
      }
      await expect(fr.at(-1)!.state).toBe("final");
      await expect(fr.at(-1)!.pill).toBeNull();
    }),
};

/** 점 가운데가 오늘 위치(data-position)에서 벗어난 거리(px) */
const offPlace = (i: number) => {
  const dot = all("dest-dot")[i]!;
  const track = dot.parentElement!.getBoundingClientRect();
  const d = dot.getBoundingClientRect();
  return Math.abs(d.x + d.width / 2 - (track.x + track.width * Number(dot.getAttribute("data-position"))));
};

// e2e home-fix-0217 · home-redesign 에서 옮김 (작업 0510)
export const Journey: Story = {
  name: "들어오기 전 투명 → 차례로 나타나며 금액 · 점이 같이 움직임 → 오늘 값 · 제자리 → 다시 와도 그대로",
  play: async () =>
    withClock(async (clock) => {
      await fold(clock);
      await clock.advance(1200);
      for (const r of snap(0).rows) await expect(r.op).toBeLessThan(0.05);

      const fr = await scroll(clock, 0.1, 3500);
      const end = fr.at(-1)!;
      const shown = rows.map((_, i) => fr.find((f) => f.rows[i]!.op > 0.05)!.t);
      await expect(shown.every((t, i) => i === 0 || t >= shown[i - 1]!)).toBe(true);
      const gap = (shown.at(-1)! - shown[0]!) / (rows.length - 1);
      await expect(gap).toBeGreaterThanOrEqual(35);
      await expect(gap).toBeLessThanOrEqual(250);
      await expect(fr.some((f) => f.rows[0]!.op > 0.1 && f.rows[0]!.op < 0.9)).toBe(true);
      let moved = 0;
      for (const [i, row] of rows.entries()) {
        const first = fr.find((f) => f.t === shown[i])!.rows[i]!;
        if (row.rateStart !== null) {
          await expect(first.text).not.toBe(row.rateText);
          await expect(new Set(fr.map((f) => f.rows[i]!.text)).size).toBeGreaterThan(3);
        } else await expect(first.text).toBe(row.rateText);
        if (Math.abs(row.position! - 0.5) >= 0.15) {
          moved++;
          await expect(Math.abs(first.dot - end.rows[i]!.dot)).toBeGreaterThan(0.5);
        }
        await expect(end.rows[i]!.op).toBeGreaterThanOrEqual(0.99);
        await expect(end.rows[i]!.text).toBe(row.rateText);
        await expect(end.rows[i]!.text).toMatch(/^[\d,.]+원$/);
        await expect(offPlace(i)).toBeLessThanOrEqual(1);
      }
      await expect(moved).toBeGreaterThanOrEqual(1);

      window.scrollTo(0, 0);
      await clock.paint();
      await clock.advance(500);
      for (const f of await scroll(clock, 0.1, 1500))
        for (const [i, row] of rows.entries()) {
          await expect(f.rows[i]!.op).toBeGreaterThanOrEqual(0.99);
          await expect(f.rows[i]!.text).toBe(row.rateText);
        }
    }),
};

export const Reduced: Story = {
  name: "움직임 줄이기 — 처음부터 모두 보임 · 금액 오늘 값 · 점 제자리",
  parameters: { reduced: true },
  render: () => <Later below="0px" />,
  play: async () =>
    withClock(async (clock) => {
      await mount(clock);
      const frames: Frame[] = [snap(0)];
      await clock.advance(1500, (t) => frames.push(snap(t)));
      for (const f of frames) {
        await expect(f.state).toBe("final");
        for (const [i, row] of rows.entries()) {
          await expect(f.rows[i]!.op).toBeGreaterThanOrEqual(0.99);
          await expect(f.rows[i]!.text).toBe(row.rateText);
          await expect(Math.abs(f.rows[i]!.dot - frames[0]!.rows[i]!.dot)).toBeLessThanOrEqual(0.5);
        }
      }
      for (const i of rows.keys()) await expect(offPlace(i)).toBeLessThanOrEqual(1);
    }),
};

// e2e a11y-first 에서 옮김 (작업 0510)
export const Names: Story = {
  name: "링크 접근 이름 — 알약일 때와 펼친 뒤가 같고 비어 있지 않음",
  play: async () =>
    withClock(async (clock) => {
      await fold(clock);
      await expect(snap(0).state).toBe("pill");
      const names = () => [...card().querySelectorAll("a")].map((a) => a.getAttribute("aria-label"));
      const folded = names();
      await expect(folded.length).toBeGreaterThanOrEqual(rows.length);
      await scroll(clock, 0.1, 2800);
      await expect(snap(0).state).toBe("final");
      await expect(names()).toEqual(folded);
      for (const name of folded) await expect((name ?? "").trim()).not.toBe("");
    }),
};
