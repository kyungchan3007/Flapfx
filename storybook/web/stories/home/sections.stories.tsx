// 홈 아래 구간 — 12달 막대 · 요금 판 · 도착지 줄 · e2e airfare-bars · home-bars · home-design · home · a11y 에서 옮김 (작업 0508)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { colorIn, contrast } from "../_play/color";
import { withClock } from "../../../ui/stories/_play/clock";
import { allowMotion, fullMotion } from "../_play/motion";
import { openMore } from "../_play/more";
import { byId, overflowX, rect } from "../_play/page";
import { at, pixel } from "../_play/viewport";
import { HomePage, onHome } from "./page";

const meta = {
  title: "운영/home/막대 · 도착지",
  parameters: { layout: "fullscreen" },
  globals: at(1280),
  beforeEach: onHome,
  render: () => <HomePage />,
} satisfies Meta;
export default meta;

type Story = StoryObj;

const doc = () => document.body;
const id = (name: string) => byId(doc(), name);
const all = (name: string, root: ParentNode = document) => [...root.querySelectorAll<HTMLElement>(`[data-testid="${name}"]`)];
const ready = () => waitFor(() => expect(id("year-section")).toBeInTheDocument());
const hit = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
const svg = () => id("year-bars") as unknown as SVGSVGElement;
const reveal = () => id("year-section").scrollIntoView();

/** 값 글 아닌 것을 지나 처음 만나는 칠해진 바탕색 */
const bgOf = (el: Element) => {
  for (let e: Element | null = el; e; e = e.parentElement) {
    const c = getComputedStyle(e).backgroundColor;
    const alpha = Number((c.match(/[\d.]+/g) ?? [])[3] ?? 1);
    if (alpha > 0.95) return c;
  }
  return colorIn(document.body, "var(--hav-card)");
};

/** 말풍선 · 꼬리표 글자 대비 */
const tagContrast = async () => {
  const tags = all("year-tag", svg());
  await expect(tags).toHaveLength(2);
  for (const t of tags) await expect(contrast(getComputedStyle(t.querySelector("text")!).fill, getComputedStyle(t.querySelector("rect")!).fill)).toBeGreaterThanOrEqual(4.5);
};

const chart = (min: number, max: number): NonNullable<Story["play"]> => async () => {
  await ready();
  reveal();
  svg().scrollIntoView({ block: "center" });
  const tags = () => all("year-tag", svg());
  await waitFor(() => expect(tags()).toHaveLength(2), { timeout: 6000 });
  const outside = () => {
    const b = rect(svg());
    return [...svg().querySelectorAll("text")].filter((t) => {
      const r = rect(t);
      return r.width > 0 && r.height > 0 && (r.left < b.left - 1 || r.right > b.right + 1 || r.top < b.top - 1 || r.bottom > b.bottom + 1);
    }).map((t) => t.textContent);
  };
  await waitFor(() => expect(outside()).toEqual([]), { timeout: 6000 });
  await expect(rect(svg()).left).toBeGreaterThanOrEqual(-1);
  await expect(rect(svg()).right).toBeLessThanOrEqual(window.innerWidth + 1);
  await expect(overflowX()).toBeLessThanOrEqual(0);
  const bars = all("year-bar", svg()).map(rect);
  for (const t of tags()) {
    const tb = rect(t.querySelector("text") ?? t);
    for (const b of bars) await expect(Math.min(tb.right, b.right) - Math.max(tb.left, b.left) > 1 && Math.min(tb.bottom, b.bottom) - Math.max(tb.top, b.top) > 1, "말풍선 글이 막대와 겹침").toBe(false);
  }
  await expect(rect(svg()).height).toBeGreaterThanOrEqual(min);
  await expect(rect(svg()).height).toBeLessThanOrEqual(max);
};

export const Chart: Story = {
  name: "12달 막대 · 값 글 · 이번 달 · 말풍선 · 대비",
  play: async (ctx) => {
    await chart(340, 420)(ctx);
    // 그래프는 폭을 잰 뒤 다시 그림 — 값 글이 막대 가운데에 자리 잡을 때까지 기다림
    const offCenter = () =>
      all("year-value", svg()).filter((v) => {
        const bar = rect(svg().querySelector(`[data-testid="year-bar"][data-month="${v.dataset.month}"]`)!);
        return Math.abs(rect(v).left + rect(v).width / 2 - (bar.left + bar.width / 2)) > 2 || bar.top - rect(v).bottom < -1;
      }).map((v) => v.dataset.month);
    await waitFor(() => expect(offCenter()).toEqual([]), { timeout: 6000 });
    const now = all("year-bar", svg()).filter((b) => b.dataset.now === "true");
    await expect(now).toHaveLength(1);
    let fill = now[0].querySelector("path")?.getAttribute("fill") ?? "";
    const gradient = fill.match(/url\(#([^)]+)\)/);
    if (gradient) fill = svg().querySelector(`#${CSS.escape(gradient[1])} stop`)?.getAttribute("stop-color") ?? "";
    await expect(fill.replace(/\s/g, "")).toBe("var(--hav-pin-cheap)");
    await expect(id("year-legend-now").textContent).toMatch(new RegExp(`이번 달\\(${now[0].dataset.month}월\\)`));

    await expect(all("year-now", svg())).toHaveLength(1);
    await expect(id("year-now")).toHaveTextContent("이번 달");
    const body = (g: Element) => {
      const parts = [...g.querySelectorAll("rect, text")].map(rect);
      const [l, t] = [Math.min(...parts.map((r) => r.left)), Math.min(...parts.map((r) => r.top))];
      return new DOMRect(l, t, Math.max(...parts.map((r) => r.right)) - l, Math.max(...parts.map((r) => r.bottom)) - t);
    };
    const boxes = [...svg().querySelectorAll('[data-testid="year-tag"], [data-testid="year-now"]')].map(body);
    await expect(boxes).toHaveLength(3);
    for (const [i, a] of boxes.entries()) {
      for (const b of boxes.slice(i + 1)) await expect(hit(a, b), "말풍선끼리").toBe(false);
      for (const v of all("year-value", svg())) await expect(hit(a, rect(v)), "말풍선 × 값 글").toBe(false);
      await expect(a.left).toBeGreaterThanOrEqual(rect(svg()).left - 1);
      await expect(a.right).toBeLessThanOrEqual(rect(svg()).right + 1);
    }
    const note = id("year-note");
    await expect(contrast(getComputedStyle(note).color, bgOf(note))).toBeGreaterThanOrEqual(4.5);
    await tagContrast();
    const link = id("year-link");
    const after = getComputedStyle(link, "::after");
    await expect(after.content === "none" || after.content === "normal" || (parseFloat(after.height) || 0) <= rect(link).height + 0.5).toBe(true);
  },
};

export const ChartPhone: Story = {
  name: "휴대폰 · 12달 줄 · 꼬리표 · 이번 달",
  ...pixel,
  play: async () => {
    await ready();
    // 휴대폰은 12달 구역이 접혀 "항공료가 싼 달" 시트 안에서 봄 (작업 0642)
    const sheet = await openMore("year");
    const rows = all("year-hrow", sheet);
    await expect(rows.length).toBeGreaterThan(1);
    const part = (li: Element, name: string) => byId(li, name);
    await waitFor(() => expect(rect(part(rows[0], "year-htrack")).width).toBeGreaterThan(0));
    const m = rows.map((li) => ({ month: li.dataset.month, top: rect(part(li, "year-hmonth")).top, track: rect(part(li, "year-htrack")), value: rect(part(li, "year-hvalue")), valueText: part(li, "year-hvalue").textContent?.trim(), monthText: part(li, "year-hmonth").textContent?.trim() }));
    for (const r of m) {
      await expect(r.valueText).toMatch(/^\d{2,3}\.\d$/);
      await expect(r.monthText).toBe(`${r.month}월`);
      await expect(Math.abs(r.track.width - m[0].track.width)).toBeLessThanOrEqual(0.5);
      await expect(Math.abs(r.track.left - m[0].track.left)).toBeLessThanOrEqual(0.5);
      await expect(Math.abs(r.value.left - m[0].value.left)).toBeLessThanOrEqual(1);
    }
    const gaps = m.slice(1).map((r, i) => r.top - m[i].top);
    for (const g of gaps) await expect(Math.abs(g - gaps[0])).toBeLessThanOrEqual(1);

    const tags = all("year-htag", sheet);
    await expect(tags).toHaveLength(3);
    await expect(Object.fromEntries(tags.map((t) => [t.dataset.kind, t.textContent?.trim()]))).toMatchObject({ high: "가장 비싼 달", low: "가장 저렴한 달", now: "이번 달" });
    for (const t of tags) {
      const li = t.closest('[data-testid="year-hrow"]')!;
      const [tr, v, row] = [rect(t), rect(part(li, "year-hvalue")), rect(part(li, "year-hmonth"))];
      await expect(tr.right).toBeLessThanOrEqual(v.left + 0.5);
      await expect((tr.top + tr.bottom) / 2).toBeGreaterThanOrEqual(row.top - 2);
      await expect((tr.top + tr.bottom) / 2).toBeLessThanOrEqual(row.bottom + 2);
      await expect(tr.left).toBeGreaterThanOrEqual(rect(part(li, "year-htrack")).left);
      await expect(contrast(getComputedStyle(t).color, getComputedStyle(t).backgroundColor)).toBeGreaterThanOrEqual(4.5);
    }
    const nowRows = rows.filter((r) => r.dataset.now === "true");
    await expect(nowRows).toHaveLength(1);
    await expect(byId(sheet, "year-legend-now").textContent).toMatch(new RegExp(`이번 달\\(${nowRows[0].dataset.month}월\\)`));
    const ref = colorIn(doc(), "var(--hav-pin-cheap)");
    await waitFor(() => expect(getComputedStyle(part(nowRows[0], "year-hfill")).backgroundColor).toBe(ref));
  },
};

export const FarePlate: Story = {
  name: "요금 판 자리 · 목록 구조 · 대비",
  play: async () => {
    await ready();
    // 휴대폰은 12달 구역이 접혀 시트 안에서 봄 (작업 0642) — 시트 안에는 지수 안내 · 순위가 함께 있음
    const root = window.innerWidth < 640 ? await openMore("year") : document.body;
    const id = (name: string) => byId(root, name);
    const plate = id("fare-rank");
    plate.scrollIntoView({ block: "center" });
    await waitFor(() => expect(plate).toHaveAttribute("data-phase"));
    const legend = id("year-legend-now").parentElement!;
    // 지수 안내 문구는 지수 그래프 설명 — 범례 → 안내 문구 → 항공료 카드 (작업 0613)
    await waitFor(() => expect(rect(id("year-note")).top).toBeGreaterThanOrEqual(rect(legend).bottom - 1));
    await waitFor(() => expect(rect(plate).top).toBeGreaterThanOrEqual(rect(id("year-note")).bottom - 1));
    await expect(rect(id("fare-rank-line")).height).toBeCloseTo(3, 0);
    await expect(rect(id("fare-rank-line")).top).toBeLessThanOrEqual(rect(plate).top + 3);
    const list = id("fare-rank-list");
    await expect(list.tagName).toBe("OL");
    await expect([...list.children].every((c) => c.tagName === "LI")).toBe(true);
    await expect(list).toHaveAccessibleName(expect.stringMatching(/항공료/));
    await expect(plate.querySelector("[aria-hidden='true']")).not.toBeNull();
    for (const name of ["fare-rank-title", "fare-rank-city", "fare-rank-price", "fare-rank-link", "fare-rank-no"]) {
      const el = id(name);
      await expect(contrast(getComputedStyle(el).color, bgOf(el)), name).toBeGreaterThanOrEqual(4.5);
    }
  },
};

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const Destinations: Story = {
  name: "도착지 줄 · 순서 · 세 칸 · 낭독 이름",
  beforeEach: allowMotion, // 접힌(pill) 첫 그림은 움직임이 켜진 브라우저에서만
  play: async () => {
    await ready();
    await expect(rect(id("home-hero")).top).toBeLessThan(rect(document.getElementById("today")!).top);
    const list = id("dest-list");
    await waitFor(() => expect(list).toHaveAttribute("data-state", "pill")); // 첫 그림은 접힘
    const links = [...list.querySelectorAll("a")];
    await expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      const row = byId(link, "dest-row");
      const city = byId(row, "dest-city").textContent!.trim();
      const rate = byId(row, "dest-rate").getAttribute("data-final");
      const name = link.getAttribute("aria-label") ?? "";
      await expect(link).toHaveAccessibleName(expect.stringMatching(/\S/));
      await expect(name).toContain(city);
      if (rate) await expect(name).toContain(rate);
      await expect(name).not.toMatch(/null|undefined|NaN/);
    }
    for (const link of list.querySelectorAll<HTMLElement>("a[href^='/currencies/']")) {
      const city = link.querySelector("p")!.textContent!.trim();
      await expect(link).toHaveAccessibleName(expect.stringMatching(new RegExp(`^${esc(city)} .+\\s*·\\s*[^·]+$`)));
      await expect(link).not.toHaveAccessibleName(expect.stringMatching(/국기/));
    }
    list.scrollIntoView({ block: "center" });
    await waitFor(() => expect(list).toHaveAttribute("data-state", "final"), { timeout: 6000 });
    const rows = all("dest-row");
    await expect(rows).toHaveLength(4);
    for (const row of rows) {
      const [r, city, rate, scale] = [row, ...["dest-city", "dest-rate", "dest-scale"].map((n) => byId(row, n))].map(rect);
      await waitFor(() => expect(rect(row).height).toBeLessThanOrEqual(130));
      for (const b of [city, rate, scale]) {
        await expect(b.top).toBeGreaterThanOrEqual(r.top - 1);
        await expect(b.bottom).toBeLessThanOrEqual(r.bottom + 1);
      }
      await expect(city.left).toBeLessThan(scale.left);
      await expect(scale.left).toBeLessThan(rate.left);
      await expect(Math.abs(city.top + city.height / 2 - (scale.top + scale.height / 2))).toBeLessThanOrEqual(r.height / 2);
    }
  },
};

export const DestinationsPhone: Story = {
  name: "휴대폰 · 도착지 줄 두 층",
  ...pixel,
  play: async () => {
    await ready();
    const list = id("dest-list");
    list.scrollIntoView();
    await waitFor(() => expect(list).not.toHaveAttribute("data-state", "pill"), { timeout: 6000 });
    const row = all("dest-row")[0];
    const stacked = () => {
      const [flag, city, rate, scale] = ["dest-flag", "dest-city", "dest-rate", "dest-scale"].map((n) => rect(byId(row, n)));
      return [flag.left < city.left, rate.left > city.left + 40, scale.top >= Math.max(city.bottom, rate.bottom) - 1];
    };
    await waitFor(() => expect(stacked()).toEqual([true, true, true]));
  },
};
export const FarePlatePhone: Story = { ...FarePlate, name: "휴대폰 · 요금 판 자리 · 목록 구조 · 대비", ...pixel };

// e2e airfare-bars 에서 옮김 (작업 0510 · 멈춘 시계)
const plateRows = () => all("fare-rank-row");
const priceDone = () => all("fare-rank-price").every((p) => p.textContent!.trim() === p.dataset.final);
const barRatio = (i: number) => rect(byId(plateRows()[i]!, "fare-rank-bar")).width / rect(byId(plateRows()[i]!, "fare-rank-track")).width;
const sectionBox = () => {
  const s = id("year-section");
  return { h: rect(s).height, below: s.nextElementSibling ? rect(s.nextElementSibling).top - rect(s).top : 0 };
};

export const FarePlateReduced: Story = {
  name: "요금 판 글 · 순위 1부터 · 움직임 줄이기는 처음부터 최종 모양",
  play: async () => {
    await ready();
    id("fare-rank").scrollIntoView({ block: "center" });
    await expect(id("fare-rank-title").textContent).toMatch(/^\d{1,2}월 출발 실제 항공료$/);
    await expect(plateRows().length).toBeGreaterThanOrEqual(1);
    await expect(plateRows().length).toBeLessThanOrEqual(6);
    for (const [i, row] of plateRows().entries()) {
      await expect(row.dataset.rank).toBe(String(i + 1));
      await expect(byId(row, "fare-rank-no").textContent!.trim()).toBe(String(i + 1));
      await expect(byId(row, "fare-rank-city").firstChild!.textContent!.trim()).toMatch(/^[가-힣 ]+$/);
      await expect(getComputedStyle(row).opacity).toBe("1");
    }
    await expect(id("fare-rank").innerText).not.toMatch(/\b[A-Z]{3}\b/);
    await expect(id("fare-rank").innerText).not.toContain("→");
    await expect(priceDone()).toBe(true);
    // 가장 비싼(마지막) 줄의 막대는 처음부터 칸 가득
    await expect(barRatio(plateRows().length - 1)).toBeGreaterThan(0.99);
  },
};

export const FarePlateMotion: Story = {
  name: "요금 판 — 줄이 차례로 · 막대가 자라 최종 모양 · 구역 높이 · 아래 위치 그대로",
  beforeEach: fullMotion,
  play: async () =>
    withClock(async (clock) => {
      await clock.paint();
      await clock.advance(200);
      const before = sectionBox();
      await expect(id("fare-rank")).toHaveAttribute("data-phase", "wait");
      id("fare-rank-list").scrollIntoView({ block: "center" });
      await clock.paint();
      await expect(id("fare-rank")).toHaveAttribute("data-phase", "run");
      const bar = byId(plateRows()[0]!, "fare-rank-bar");
      // CSS 움직임은 시계가 멈춰도 흐르므로 직접 세워 시각을 옮김
      // 끝없이 깜빡이는 점은 뺌
      const anims = id("fare-rank").getAnimations({ subtree: true }).filter((a) => a.effect!.getComputedTiming().iterations !== Infinity);
      await expect(anims.length).toBeGreaterThan(0);
      const seek = async (ms: number) => {
        for (const a of anims) {
          a.pause();
          a.currentTime = ms;
        }
        await clock.paint();
      };
      await seek(120);
      const early = rect(bar).width;
      const op = () => plateRows().map((r) => Number(getComputedStyle(r).opacity));
      const mid = op();
      await expect(mid[0]!).toBeGreaterThan(mid.at(-1)!);
      await expect(sectionBox()).toEqual(before);
      for (const a of anims) a.finish();
      await clock.advance(4000);
      await expect(early).toBeLessThan(rect(bar).width);
      await expect(op().every((o) => o === 1)).toBe(true);
      await expect(priceDone()).toBe(true);
      await expect(Math.abs(sectionBox().h - before.h)).toBeLessThanOrEqual(1);
      await expect(Math.abs(sectionBox().below - before.below)).toBeLessThanOrEqual(1);
      // 남은 나타나기(실제 시간으로 도는 것)를 끝낸 뒤 접근성 검사
      for (const a of document.getAnimations()) if (a.effect!.getComputedTiming().iterations !== Infinity) a.finish();
      await clock.paint();
    }),
};
