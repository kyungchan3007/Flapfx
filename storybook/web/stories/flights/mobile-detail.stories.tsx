// 작업 0628 — 여행 타이밍 휴대폰: 접은 값을 시트 세 개(12달 · 요일별 · 최고 최저)로 봄 (구현 전에는 FAIL 이 정상)
//   이름 · testid 는 sdd 로 고정: window-all · window-sheet(-close · -backdrop · -band · -month) · airfare-week-open · airfare-week-sheet(-row) · peak-open · peak-sheet · peak-max · peak-min · metric-cheap-board
import type { Meta, StoryObj } from "@storybook/react-vite";
import axe from "axe-core";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, userEvent, waitFor } from "storybook/test";
import { FlightsPage } from "@/features/flights/flights-page";
import { setPathname } from "../../mocks/next-navigation";
import { finishAnimations } from "../../../ui/stories/_play/clock";
import { airfare, fxMonthly, travel } from "../_fixtures/flights";
import { byId, overflowX, rect } from "../_play/page";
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
const text = (e: Element) => (e.textContent ?? "").replace(/\s+/g, " ").trim();
const ready = () => waitFor(() => expect(id("airfare-section")).toBeVisible());
/** 아래 구역 위치 · 높이 — 시트를 열고 닫거나 달 · 도시를 바꿔도 1px 안에서 같아야 함 */
const where = () => ["flights-ticket", "window-section", "airfare-section"].map((n) => [rect(id(n)).top + window.scrollY, rect(id(n)).height]).flat();
const same = (a: number[], b: number[]) => a.every((v, i) => Math.abs(v - b[i]) <= 1);

type Sheet = { open: string; sheet: string; title: string };
const SHEETS: Sheet[] = [
  { open: "window-all", sheet: "window-sheet", title: "달마다 항공료 지수" },
  { open: "airfare-week-open", sheet: "airfare-week-sheet", title: "요일별 평균" },
  { open: "peak-open", sheet: "peak-sheet", title: "항공료 최고 · 최저" },
];
const opened = async (s: Sheet) => {
  id(s.open).scrollIntoView({ block: "center" });
  await userEvent.click(id(s.open));
  await waitFor(() => expect(id(s.sheet)).toBeVisible());
};
const closed = async (s: Sheet) => {
  await waitFor(() => expect(maybe(s.sheet)).toBeNull());
  await waitFor(() => expect(id(s.open)).toHaveFocus());
  await expect(id(s.open)).toHaveAttribute("aria-expanded", "false");
};

// ── 열기 · 닫기 · 초점 · 접근성 (시트 세 개 모두)
const lifecycle = (s: Sheet, how: "close" | "backdrop" | "escape"): Story["play"] => async () => {
  await ready();
  await expect(id(s.open)).toHaveAttribute("aria-haspopup", "dialog");
  const before = where();
  await opened(s);
  await expect(id(s.open)).toHaveAttribute("aria-expanded", "true");
  const dialog = id(s.sheet);
  await expect(dialog).toHaveAttribute("role", "dialog");
  await expect(dialog).toHaveTextContent(s.title);
  await waitFor(() => expect(id(`${s.sheet}-close`)).toHaveFocus()); // 열면 초점은 닫기로
  await expect(id(`${s.sheet}-close`).getBoundingClientRect().height).toBeGreaterThanOrEqual(44 - 1);
  await finishAnimations(); // 시트가 올라오고 막이 짙어지는 움직임이 끝난 뒤 모든 규칙으로 검사
  const result = await axe.run(dialog);
  await expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  await expect(overflowX()).toBeLessThanOrEqual(0);
  if (how === "close") await userEvent.click(id(`${s.sheet}-close`));
  else if (how === "backdrop") await userEvent.click(id(`${s.sheet}-backdrop`));
  else await userEvent.keyboard("{Escape}");
  await closed(s);
  await expect(same(where(), before), "시트를 열고 닫은 뒤 아래 위치").toBe(true);
};
export const MonthsClose: Story = { name: "12달 시트 · ✕ 로 닫힘 · 초점이 연 버튼으로", play: lifecycle(SHEETS[0], "close") };
export const MonthsBackdrop: Story = { name: "12달 시트 · 바깥으로 닫힘", play: lifecycle(SHEETS[0], "backdrop") };
export const MonthsEscape: Story = { name: "12달 시트 · Esc 로 닫힘", play: lifecycle(SHEETS[0], "escape") };
export const WeekClose: Story = { name: "요일 시트 · ✕ 로 닫힘 · 초점이 연 버튼으로", play: lifecycle(SHEETS[1], "close") };
export const WeekBackdrop: Story = { name: "요일 시트 · 바깥으로 닫힘", play: lifecycle(SHEETS[1], "backdrop") };
export const WeekEscape: Story = { name: "요일 시트 · Esc 로 닫힘", play: lifecycle(SHEETS[1], "escape") };
export const PeakClose: Story = { name: "최고 최저 시트 · ✕ 로 닫힘 · 초점이 연 버튼으로", play: lifecycle(SHEETS[2], "close") };
export const PeakBackdrop: Story = { name: "최고 최저 시트 · 바깥으로 닫힘", play: lifecycle(SHEETS[2], "backdrop") };
export const PeakEscape: Story = { name: "최고 최저 시트 · Esc 로 닫힘", play: lifecycle(SHEETS[2], "escape") };

// ── 12달 시트
export const MonthsSheet: Story = {
  name: "12달 시트 · 12달 전부 · 달을 고르면 닫히고 그 달로 바뀜 · 아래 위치 그대로",
  play: async () => {
    await ready();
    const keyMonths = all("window-month").filter((b) => b.checkVisibility()).map((b) => Number(b.dataset.month));
    await expect(keyMonths.length).toBeGreaterThanOrEqual(2);
    await expect(keyMonths.length).toBeLessThanOrEqual(3);
    await expect(shown("window-all")).toBe(true);
    await expect(id("window-all")).toHaveTextContent("12달 모두 보기");
    const before = where();
    await opened(SHEETS[0]);
    const months = all("window-sheet-month");
    await expect(months.map((b) => Number(b.dataset.month))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    await expect(all("window-sheet-band")).toHaveLength(1);
    await expect(id("window-sheet-band").hasAttribute("data-brief")).toBe(false);
    // 보이는 줄에 없는 달을 고름
    const pick = months.find((b) => !keyMonths.includes(Number(b.dataset.month)))!;
    const m = Number(pick.dataset.month);
    await userEvent.click(pick);
    await closed(SHEETS[0]);
    await waitFor(() => expect(document.querySelector(`[data-testid="window-month"][data-month="${m}"]`)).toHaveAttribute("aria-pressed", "true"));
    await expect(id("window-value").dataset.final ?? text(id("window-value"))).toContain(pick.dataset.value!);
    await expect(same(where(), before), "달을 고른 뒤 아래 위치").toBe(true);
    // 고른 달이 보이는 줄에 없으면 눌린 줄이 없음 · 줄을 더하지 않음 (prd 가정)
    await expect(all("window-month").filter((b) => b.checkVisibility()).map((b) => Number(b.dataset.month))).toEqual(keyMonths);
  },
};

// ── 요일 시트
export const WeekSheet: Story = {
  name: "요일 시트 · 7줄 · 값은 지금 고른 도시 · 도시를 바꾸면 따라 바뀜",
  play: async () => {
    await ready();
    await expect(shown("airfare-week-open")).toBe(true);
    await expect(id("airfare-week-open")).toHaveTextContent("요일별 보기");
    await expect(all("airfare-week-row")).toHaveLength(7); // 접은 구역 값은 HTML 에 그대로
    await expect(all("airfare-week-row").some((e) => e.checkVisibility())).toBe(false); // 휴대폰에서는 막대 구역을 숨김
    const rowsOf = () => all("airfare-week-sheet-row").map(text);
    const pageRows = () => all("airfare-week-row").map(text);
    await opened(SHEETS[1]);
    const first = rowsOf();
    await expect(first).toHaveLength(7);
    await expect(first).toEqual(pageRows());
    await userEvent.keyboard("{Escape}");
    await closed(SHEETS[1]);
    const before = where();
    const second = all("airfare-chip").filter((c) => c.checkVisibility())[1];
    second.scrollIntoView({ block: "center" });
    await userEvent.click(second);
    await waitFor(() => expect(pageRows()).not.toEqual(first));
    await expect(same(where(), before), "도시를 바꾼 뒤 아래 위치").toBe(true);
    await opened(SHEETS[1]);
    await expect(rowsOf()).toEqual(pageRows());
    await expect(rowsOf()).not.toEqual(first);
  },
};

// ── 최고 최저 시트
export const PeakSheet: Story = {
  name: "최고 최저 시트 · 글자판 → 최고 → 최저 순서 · 원/달러 없음 · 맨 아래 원/달러 줄 숨김",
  play: async () => {
    await ready();
    await expect(maybe("metric-cheap-board")).toBeNull(); // 목록에서 시트로 옮김
    await expect(id("peak-open")).toHaveTextContent("최고 · 최저 보기");
    await expect(id("peak-open").getBoundingClientRect().height).toBeGreaterThanOrEqual(44 - 1);
    await expect(id("metric-list").nextElementSibling!.contains(id("peak-open"))).toBe(true); // 목록 안이 아니라 바로 다음 형제
    await expect(id("metric-list").contains(id("peak-open"))).toBe(false);
    await opened(SHEETS[2]);
    const dialog = id("peak-sheet");
    const board = byId(dialog, "metric-cheap-board");
    const [max, min] = [byId(dialog, "peak-max"), byId(dialog, "peak-min")];
    const before = (a: Element, b: Element) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    await expect(before(board, max)).toBe(true);
    await expect(before(max, min)).toBe(true);
    await expect(max).toHaveTextContent("최고");
    await expect(min).toHaveTextContent("최저");
    await expect(dialog).toHaveTextContent("같은 달 평균 기준");
    await expect(dialog.textContent).not.toMatch(/원\/달러|한국수출입은행/);
  },
};

// ── 접은 값은 서버가 만든 HTML 에 있음
export const FoldedInHtml: Story = {
  name: "접은 값(12달 · 요일 7개 · 최고 · 최저 · 원/달러)이 서버 HTML 에 있음 · 시트 내용은 열기 전에 없음",
  play: async () => {
    const html = renderToStaticMarkup(page());
    await expect(html.match(/data-testid="window-month"/g)).toHaveLength(12);
    await expect(html.match(/data-testid="airfare-week-row"/g)).toHaveLength(7);
    await expect(html).toContain("원/달러");
    await expect(html).toMatch(/최고/);
    await expect(html).toMatch(/최저/);
    for (const name of ["window-sheet", "airfare-week-sheet", "peak-sheet", "window-sheet-month", "airfare-week-sheet-row", "peak-max", "peak-min"]) await expect(html).not.toContain(`data-testid="${name}"`);
    await expect(html.match(/data-testid="window-month"/g)).toHaveLength(12);
  },
};

// ── 넘침 없음 · 시트를 열어도 (270 부터)
const overflowAt = (width: number): Story => ({
  name: `${width} · 가로 넘침 없음 · 시트 세 개를 열어도 · 새 버튼 44px 이상`,
  ...custom(width),
  play: async () => {
    await ready();
    await expect(overflowX()).toBeLessThanOrEqual(0);
    for (const s of SHEETS) {
      await expect(id(s.open).getBoundingClientRect().height).toBeGreaterThanOrEqual(44 - 1);
      await opened(s);
      await expect(overflowX()).toBeLessThanOrEqual(0);
      const r = id(s.sheet).getBoundingClientRect();
      await expect(r.left).toBeGreaterThanOrEqual(0);
      await expect(r.right).toBeLessThanOrEqual(window.innerWidth + 1);
      await userEvent.keyboard("{Escape}");
      await closed(s);
    }
  },
});
export const Overflow270: Story = overflowAt(270);
export const Overflow320: Story = overflowAt(320);
export const Overflow360: Story = overflowAt(360);
export const Overflow390: Story = overflowAt(390);

// ── 목록 한 줄: 360 미만에서만 그래프와 "최근 2년 흐름" 숨김
const listAt = (width: number, graph: boolean): Story => ({
  name: `${width} · 지표 목록 ${graph ? "그래프와 안내 글 보임" : "그래프와 안내 글 숨김 · 작년 대비는 보임"}`,
  ...custom(width),
  play: async () => {
    await ready();
    const rows = all("metric-row");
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
const widePage = (width: number, vertical: boolean): Story => ({
  name: `${width} · ${vertical ? "세로 막대 12개 · 12달 버튼 없음" : "12달 막대 · 요일 막대 · 가로 띠 보임"}`,
  ...(width === 1280 ? { globals: at(1280) } : custom(width)),
  play: async () => {
    await ready();
    await expect(shown("window-all")).toBe(false); // 592 미만에서만
    await expect(shown("airfare-week-open")).toBe(width < 640); // 640 미만에서만
    await expect(shown("peak-open")).toBe(width < 640);
    await expect(all("window-month").filter((b) => b.checkVisibility())).toHaveLength(12);
    if (!vertical) {
      await expect(all("airfare-week-row").every((e) => e.checkVisibility())).toBe(true);
      await expect(shown("flights-strip")).toBe(true);
    }
    await expect(overflowX()).toBeLessThanOrEqual(0);
  },
});
export const Wide1280: Story = widePage(1280, false);
export const Wide640: Story = widePage(640, false);
export const Wide600: Story = widePage(600, true);

// ── 폭이 넓어져 연 버튼이 사라지면 시트도 닫힘
export const NarrowToWide: Story = {
  name: "시트를 연 채 연 버튼이 안 보이게 되면 닫힘",
  play: async () => {
    await ready();
    await opened(SHEETS[0]);
    const btn = id("window-all");
    btn.style.display = "none";
    window.dispatchEvent(new Event("resize"));
    await waitFor(() => expect(maybe("window-sheet")).toBeNull());
    btn.style.display = "";
  },
};
