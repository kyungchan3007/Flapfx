// 작업 0642 (#933) — 휴대폰 홈 · 여행 타이밍 · 예산 여행지: 문서 길이 · 칸 사이 여백 · 서버 HTML · 홈 "항공료가 싼 달" 시트
import type { Meta, StoryObj } from "@storybook/react-vite";
import axe from "axe-core";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, waitFor } from "storybook/test";
import { CALENDAR, LEVELS } from "@/features/budget/budget.fixture";
import { BudgetPage } from "@/features/budget/budget-page";
import { FlightsPage } from "@/features/flights/flights-page";
import { setPathname } from "../../mocks/next-navigation";
import { finishAnimations } from "../../../ui/stories/_play/clock";
import { airfare, fxMonthly, travel } from "../_fixtures/flights";
import { HomePage, onHome } from "../home/page";
import { closeMore, doubledIds, moreRow, openMore } from "../_play/more";
import { byId, overflowX, rect } from "../_play/page";
import { custom } from "../_play/viewport";

const meta = {
  title: "운영/more/휴대폰 세 화면",
  parameters: { layout: "fullscreen" },
  beforeEach: onHome,
} satisfies Meta;
export default meta;
type Story = StoryObj;

const id = (name: string) => byId(document.body, name);
const home = () => <HomePage />;
const flights = () => <FlightsPage travel={travel} fxMonthly={fxMonthly} airfare={airfare} />;
const budget = () => <BudgetPage calendar={CALENDAR} levels={LEVELS} />;
const onPath = (path: string) => () => {
  setPathname(path);
  window.scrollTo(0, 0);
  return () => setPathname("/currencies");
};

const short: Story["play"] = async () => {
  await waitFor(() => expect(id("more-section")).toBeVisible());
  await finishAnimations();
  await waitFor(() => expect(document.documentElement.scrollHeight / 844, "문서 길이(장)").toBeLessThanOrEqual(2.8));
  await expect(overflowX()).toBeLessThanOrEqual(0);
};
const phone = custom(390, 844);
export const HomeShort: Story = { name: "홈 · 390 × 844 에서 2.8장 이하", ...phone, render: home, play: short };
export const FlightsShort: Story = { name: "여행 타이밍 · 2.8장 이하", ...phone, beforeEach: onPath("/flights"), render: flights, play: short };
export const BudgetShort: Story = { name: "예산 여행지 · 2.8장 이하", ...phone, beforeEach: onPath("/budget"), render: budget, play: short };

/** "더 보기" 묶음 앞뒤 칸과의 빈 자리 — 바로 앞 · 뒤에 보이는 칸의 안쪽 여백까지 더함 */
const around: Story["play"] = async () => {
  await waitFor(() => expect(id("more-section")).toBeVisible());
  const more = id("more-section");
  const near = (step: "previousElementSibling" | "nextElementSibling") => {
    for (let e: Element | null = more; e && e !== document.body; e = e.parentElement) {
      for (let s = e[step]; s; s = s[step]) if (s.checkVisibility() && rect(s).height > 0) return s as HTMLElement;
    }
    return null;
  };
  const prev = near("previousElementSibling")!;
  await expect(rect(more).top - rect(prev).bottom + parseFloat(getComputedStyle(prev).paddingBottom), "위").toBeLessThanOrEqual(24);
  const next = near("nextElementSibling");
  // 바닥 글(footer)은 선으로 나뉜 다른 띠 — 안쪽 여백은 빼고 바깥 빈 자리만 봄
  if (next) await expect(rect(next).top - rect(more).bottom + (next.tagName === "FOOTER" ? 0 : parseFloat(getComputedStyle(next).paddingTop)), "아래").toBeLessThanOrEqual(24);
};
export const HomeGap: Story = { name: "홈 · 더 보기 앞뒤 여백 24px 이하", ...phone, render: home, play: around };
export const FlightsGap: Story = { name: "여행 타이밍 · 더 보기 앞뒤 여백 24px 이하", ...phone, beforeEach: onPath("/flights"), render: flights, play: around };
export const BudgetGap: Story = { name: "예산 여행지 · 더 보기 앞뒤 여백 24px 이하", ...phone, beforeEach: onPath("/budget"), render: budget, play: around };

const yearSheet = (close: "close" | "escape" | "backdrop"): Story["play"] => async () => {
  await waitFor(() => expect(moreRow("year")).toBeVisible());
  await expect(moreRow("year").textContent).toMatch(/항공료가 싼 달.*12달 지수( · 도시 \d+곳)?/);
  await expect(id("year-section")).not.toBeVisible();
  const row = moreRow("year");
  row.scrollIntoView({ block: "center" });
  const place = () => [document.documentElement.scrollHeight, Math.round(window.scrollY), Math.round(rect(row).top)];
  await finishAnimations();
  const before = place();
  const sheet = await openMore("year");
  await waitFor(() => expect(byId(sheet, "year-legend-now")).toBeVisible());
  await expect(sheet.querySelectorAll('[data-testid="year-hrow"]')).toHaveLength(12);
  await expect(sheet.textContent).toContain("항공료 그래프 자세히");
  await expect(doubledIds(), "같은 id 두 개 없음").toEqual([]);
  await expect(sheet.querySelector('[aria-haspopup="dialog"]'), "시트 안에서 다른 시트를 열지 않음").toBeNull();
  await expect(overflowX()).toBeLessThanOrEqual(0);
  await finishAnimations();
  const result = await axe.run(sheet);
  await expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  await closeMore("year", close);
  await expect(place(), "페이지 높이 · 위치 그대로").toEqual(before);
};
export const Year270: Story = { name: "홈 · 270 · 12달 시트 · ✕", ...custom(270), render: home, play: yearSheet("close") };
export const Year390: Story = { name: "홈 · 390 · 12달 시트 · Esc", ...phone, render: home, play: yearSheet("escape") };
export const Year639: Story = { name: "홈 · 639 · 12달 시트 · 바깥", ...custom(639), render: home, play: yearSheet("backdrop") };

export const HomeWide: Story = {
  name: "홈 · 640 · 더 보기 없음 · 12달 구역과 도착지 네 곳이 보임",
  ...custom(640),
  render: home,
  play: async () => {
    await waitFor(() => expect(id("year-section")).toBeVisible());
    await expect(id("more-section")).not.toBeVisible();
    await expect([...document.querySelectorAll<HTMLElement>('[data-testid="dest-row"]')].filter((r) => r.checkVisibility())).toHaveLength(4);
  },
};

export const InHtml: Story = {
  name: "접은 칸의 글이 서버 HTML 에 있음",
  render: () => <p>서버 HTML 확인</p>,
  play: async () => {
    const [h, f, b] = [home(), flights(), budget()].map((page) => renderToStaticMarkup(page));
    await expect(h.match(/data-testid="dest-row"/g)).toHaveLength(4);
    await expect(h).toContain("year-section");
    for (const name of ["window-section", "flights-back", "airfare-week-row"]) await expect(f).toContain(name);
    await expect(b.match(/data-testid="budget-row"/g)).toHaveLength(7);
    await expect(b).toContain("예산을 넘는 곳 3곳");
  },
};

/** 두 칸 사이의 빈 자리 — 상자 사이 + 앞 칸 아래 · 뒤 칸 위 안쪽 여백 */
const between = (a: string, b: string): Story["play"] => async () => {
  await waitFor(() => expect(document.querySelector(b)).toBeVisible());
  const [prev, next] = [document.querySelector<HTMLElement>(a)!, document.querySelector<HTMLElement>(b)!];
  await expect(rect(next).top - rect(prev).bottom + parseFloat(getComputedStyle(prev).paddingBottom) + parseFloat(getComputedStyle(next).paddingTop)).toBeLessThanOrEqual(24);
};
const switchToTitle = between('[data-testid="trip-switch"]', '[data-testid="flights-hero"]');
const summaryToLegend = between(".bud-top", ".bud-legend");
export const FlightsTop390: Story = { name: "여행 타이밍 · 390 · 전환 → 제목 24px 이하", ...phone, beforeEach: onPath("/flights"), render: flights, play: switchToTitle };
export const FlightsTop270: Story = { name: "여행 타이밍 · 270 · 전환 → 제목 24px 이하", ...custom(270), beforeEach: onPath("/flights"), render: flights, play: switchToTitle };
export const BudgetLegend390: Story = { name: "예산 · 390 · 요약 → 범례 24px 이하", ...phone, beforeEach: onPath("/budget"), render: budget, play: summaryToLegend };
export const BudgetLegend270: Story = { name: "예산 · 270 · 요약 → 범례 24px 이하", ...custom(270), beforeEach: onPath("/budget"), render: budget, play: summaryToLegend };
