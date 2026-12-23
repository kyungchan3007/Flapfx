// 작업 0628 → 0642 — 여행 타이밍 휴대폰: 접은 네 칸을 "더 보기" 시트(window · days · week · yoy)로 봄
//   지난 시트 셋(12달 · 요일별 · 최고 최저)의 확인을 네 시트 안으로 옮김
import type { Meta, StoryObj } from "@storybook/react-vite";
import axe from "axe-core";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, userEvent, waitFor } from "storybook/test";
import { FlightsPage } from "@/features/flights/flights-page";
import { setPathname } from "../../mocks/next-navigation";
import { finishAnimations } from "../../../ui/stories/_play/clock";
import { airfare, fxMonthly, travel } from "../_fixtures/flights";
import { byId, overflowX, rect } from "../_play/page";
import { closeMore, doubledIds, moreRow, openMore } from "../_play/more";
import { at, custom } from "../_play/viewport";

const page = () => <FlightsPage travel={travel} fxMonthly={fxMonthly} airfare={airfare} />;
const meta = {
  title: "운영/flights/휴대폰 시트",
  parameters: { layout: "fullscreen" },
  globals: at(390),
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

const id = (name: string) => byId(document.body, name);
const all = (name: string) => [...document.querySelectorAll<HTMLElement>(`[data-testid="${name}"]`)];
const maybe = (name: string) => document.querySelector<HTMLElement>(`[data-testid="${name}"]`);
const shown = (name: string) => all(name).some((e) => e.checkVisibility());
const within = (root: Element, name: string) => [...root.querySelectorAll<HTMLElement>(`[data-testid="${name}"]`)];
const text = (e: Element) => (e.textContent ?? "").replace(/\s+/g, " ").trim();
const ready = () => waitFor(() => expect(id("airfare-section")).toBeVisible());
const wideReady = ready;
const SHEETS = [
  { row: "window", title: "달마다 항공료 지수" },
  { row: "days", title: "출발일별 가격" },
  { row: "week", title: "가장 싼 요일" },
  { row: "yoy", title: "작년과 비교" },
] as const;
type Row = (typeof SHEETS)[number]["row"];
/** 페이지 높이 · 스크롤 · 누른 줄 위치 — 시트를 여닫아도 그대로 */
const place = (row: Row) => [document.documentElement.scrollHeight, Math.round(window.scrollY), Math.round(rect(moreRow(row)).top)];

export const Folded: Story = {
  name: "390 · 접은 네 칸은 안 보이고 줄 넷 · 전환 · 제목 · 탑승권은 보임",
  play: async () => {
    await ready();
    await expect(all("more-row").map((r) => r.dataset.row)).toEqual(SHEETS.map((s) => s.row));
    for (const name of ["window-section", "flights-back"]) await expect(id(name)).not.toBeVisible();
    for (const s of [".af-top", ".af-facts"]) await expect(document.querySelector(s)).not.toBeVisible();
    for (const name of ["flights-hero", "airfare-pass"]) await expect(id(name)).toBeVisible();
    await expect(overflowX()).toBeLessThanOrEqual(0);
  },
};

const lifecycle = (s: (typeof SHEETS)[number], how: "close" | "backdrop" | "escape"): Story["play"] => async () => {
  await ready();
  const row = moreRow(s.row);
  await expect(row).toHaveAttribute("aria-haspopup", "dialog");
  row.scrollIntoView({ block: "center" });
  const before = place(s.row);
  const dialog = await openMore(s.row);
  await expect(row).toHaveAttribute("aria-expanded", "true");
  await expect(dialog).toHaveAttribute("role", "dialog");
  await expect(dialog).toHaveTextContent(s.title);
  await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
  await expect(rect(id(`more-${s.row}-close`)).height).toBeGreaterThanOrEqual(44 - 1);
  await expect(doubledIds(), "같은 id 두 개 없음").toEqual([]);
  await finishAnimations();
  const result = await axe.run(dialog);
  await expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  await expect(overflowX()).toBeLessThanOrEqual(0);
  await closeMore(s.row, how);
  await expect(row).toHaveAttribute("aria-expanded", "false");
  await expect(place(s.row), "페이지 높이 · 위치 그대로").toEqual(before);
};
export const MonthsClose: Story = { name: "12달 시트 · ✕ 로 닫힘", play: lifecycle(SHEETS[0], "close") };
export const DaysBackdrop: Story = { name: "출발일 시트 · 바깥으로 닫힘", play: lifecycle(SHEETS[1], "backdrop") };
export const WeekEscape: Story = { name: "요일 시트 · Esc 로 닫힘", play: lifecycle(SHEETS[2], "escape") };
export const YoyClose: Story = { name: "작년 비교 시트 · ✕ 로 닫힘", play: lifecycle(SHEETS[3], "close") };

export const MonthsSheet: Story = {
  name: "12달 시트 · 12달 전부 · 달을 고르면 그 달로 바뀜",
  play: async () => {
    await ready();
    const dialog = await openMore("window");
    const months = within(dialog, "window-sheet-month");
    await expect(months.map((b) => Number(b.dataset.month))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    for (const b of months) await expect(b).toBeVisible();
    const pick = months.find((b) => b.getAttribute("aria-pressed") !== "true")!;
    await userEvent.click(pick);
    await waitFor(() => expect(pick).toHaveAttribute("aria-pressed", "true"));
    await waitFor(() => expect(within(dialog, "window-value")[0].dataset.final).toBe(pick.dataset.value));
  },
};

export const DaysSheet: Story = {
  name: "출발일 시트 · 고른 날이 뒤 탑승권의 날짜 · 가격과 같음",
  play: async () => {
    await ready();
    const dialog = await openMore("days");
    const day = within(dialog, "airfare-day").find((b) => b.getAttribute("aria-pressed") !== "true")!;
    const [, mm, dd] = day.dataset.depart!.split("-");
    const price = day.dataset.price!;
    day.scrollIntoView({ block: "center", inline: "center" });
    await userEvent.click(day);
    await waitFor(() => expect(day).toHaveAttribute("aria-pressed", "true"));
    await closeMore("days");
    await waitFor(() => expect(text(id("airfare-dep"))).toContain(`${Number(mm)}.${dd}`));
    await waitFor(() => expect(id("airfare-board").dataset.final).toBe(price));
    // 다시 열어도 고른 날 그대로
    const again = await openMore("days");
    await expect(within(again, "airfare-day").find((b) => b.getAttribute("aria-pressed") === "true")!.dataset.depart).toBe(day.dataset.depart);
  },
};

export const CityShared: Story = {
  name: "본문에서 고른 도시가 출발일 · 요일 시트에도 그대로",
  play: async () => {
    await ready();
    const bodyPrices = () => within(id("airfare-section"), "airfare-day").map((b) => b.dataset.price);
    const bodyWeek = () => within(id("airfare-section"), "airfare-week-row").map(text);
    const [prices, week] = [bodyPrices(), bodyWeek()];
    const second = all("airfare-chip").filter((c) => c.checkVisibility())[1];
    second.scrollIntoView({ block: "center" });
    await userEvent.click(second);
    await waitFor(() => expect(bodyPrices()).not.toEqual(prices));
    const days = await openMore("days");
    await expect(within(days, "airfare-day").map((b) => b.dataset.price)).toEqual(bodyPrices());
    await closeMore("days");
    const sheet = await openMore("week");
    await expect(within(sheet, "airfare-week-sheet-row").map(text)).toEqual(bodyWeek());
    await expect(within(sheet, "airfare-week-sheet-row")).toHaveLength(7);
    await expect(bodyWeek()).not.toEqual(week);
    await expect(within(sheet, "airfare-fact")).toHaveLength(2);
  },
};

export const YoySheet: Story = {
  name: "작년 비교 시트 · 지표 셋 → 글자판 → 최고 → 최저",
  play: async () => {
    await ready();
    const dialog = await openMore("yoy");
    await expect(within(dialog, "metric-row")).toHaveLength(3);
    const [list, board, max, min] = ["metric-list", "metric-cheap-board", "peak-max", "peak-min"].map((n) => byId(dialog, n));
    const before = (a: Element, b: Element) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    await expect([before(list, board), before(board, max), before(max, min)]).toEqual([true, true, true]);
    await expect(max).toHaveTextContent("최고");
    await expect(min).toHaveTextContent("최저");
    await expect(dialog).toHaveTextContent("같은 달 평균 기준");
  },
};

export const FoldedInHtml: Story = {
  name: "접은 값(12달 · 요일 7개 · 지표 셋 · 원/달러)이 서버 HTML 에 있음 · 시트 내용은 열기 전에 없음",
  play: async () => {
    const html = renderToStaticMarkup(page());
    await expect(html.match(/data-testid="window-month"/g)).toHaveLength(12);
    await expect(html.match(/data-testid="airfare-week-row"/g)).toHaveLength(7);
    await expect(html.match(/data-testid="metric-row"/g)).toHaveLength(3);
    await expect(html).toContain("원/달러");
    await expect(html).toMatch(/최고/);
    await expect(html).toMatch(/최저/);
    for (const name of ["window-sheet-month", "airfare-week-sheet-row", "peak-max", "peak-min"]) await expect(html).not.toContain(`data-testid="${name}"`);
  },
};

export const Failed: Story = {
  name: "항공료 지수 받기 실패 · 안내는 접지 않고 보임",
  render: () => <FlightsPage travel={[]} fxMonthly={fxMonthly} airfare={airfare} airFailed />,
  play: async () => {
    await ready();
    await expect(id("flights-back")).toBeVisible();
    await expect(all("more-row").map((r) => r.dataset.row)).toEqual(["days", "week"]);
  },
};

const overflowAt = (width: number): Story => ({
  name: `${width} · 가로 넘침 없음 · 시트 넷을 열어도`,
  ...custom(width),
  play: async () => {
    await ready();
    await expect(overflowX()).toBeLessThanOrEqual(0);
    for (const s of SHEETS) {
      await expect(rect(moreRow(s.row)).height).toBeGreaterThanOrEqual(44 - 1);
      const dialog = await openMore(s.row);
      await expect(overflowX()).toBeLessThanOrEqual(0);
      await waitFor(() => expect(rect(dialog).left).toBeGreaterThanOrEqual(0));
      await expect(rect(dialog).right).toBeLessThanOrEqual(window.innerWidth + 1);
      await closeMore(s.row);
    }
  },
});
export const Overflow270: Story = overflowAt(270);
export const Overflow320: Story = overflowAt(320);
export const Overflow360: Story = overflowAt(360);
export const Overflow390: Story = overflowAt(390);

// ── 시트의 목록: 360 미만에서만 그래프와 "최근 2년 흐름" 숨김
const listAt = (width: number, graph: boolean): Story => ({
  name: `${width} · 지표 목록 ${graph ? "그래프와 안내 글 보임" : "그래프와 안내 글 숨김 · 작년 대비는 보임"}`,
  ...custom(width),
  play: async () => {
    await ready();
    const rows = within(await openMore("yoy"), "metric-row");
    await expect(rows).toHaveLength(3);
    const note = [...rows[2].querySelectorAll("*")].find((e) => e.children.length === 0 && /최근 2년 흐름/.test(e.textContent ?? ""))!;
    for (const row of rows) await expect(row.querySelector("svg")!.checkVisibility()).toBe(graph);
    await expect(note.checkVisibility()).toBe(graph);
    await expect(text(rows[0])).toContain("작년보다");
    await expect([...rows[0].querySelectorAll("*")].find((e) => e.children.length === 0 && /작년보다/.test(e.textContent ?? ""))!.checkVisibility()).toBe(true);
    await expect(overflowX()).toBeLessThanOrEqual(0);
    // 그래프가 비어도 줄 높이는 같음 — 세 줄 높이 차이가 글 줄 수 밖에서 생기지 않게 두 줄 이내
    for (const row of rows) await expect(row.getBoundingClientRect().height).toBeLessThan(110);
  },
});
export const List359: Story = listAt(359, false);
export const List360: Story = listAt(360, true);

// ── 넓은 폭은 지금과 같음
const widePage = (width: number): Story => ({
  name: `${width} · 더 보기 없음 · 접던 칸이 모두 보임`,
  ...(width === 1280 ? { globals: at(1280) } : custom(width)),
  play: async () => {
    await wideReady();
    await expect(id("more-section")).not.toBeVisible();
    await expect(all("window-month").filter((b) => b.checkVisibility())).toHaveLength(12);
    await expect(all("airfare-week-row").every((e) => e.checkVisibility())).toBe(true);
    for (const name of ["window-section", "flights-back", "flights-strip"]) await expect(shown(name)).toBe(true);
    await expect(overflowX()).toBeLessThanOrEqual(0);
  },
});
export const Wide1280: Story = widePage(1280);
export const Wide640: Story = widePage(640);

// ── 폭이 넓어져 연 줄이 사라지면 시트도 닫힘
export const NarrowToWide: Story = {
  name: "시트를 연 채 연 줄이 안 보이게 되면 닫힘",
  play: async () => {
    await ready();
    await openMore("window");
    const btn = moreRow("window");
    btn.style.display = "none";
    window.dispatchEvent(new Event("resize"));
    await waitFor(() => expect(maybe("more-window")).toBeNull());
    btn.style.display = "";
  },
};
