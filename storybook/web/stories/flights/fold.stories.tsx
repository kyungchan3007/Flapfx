// 접은 폴드 270 폭 — 도시 더보기 시트 · 달력 범례 · 세로 달력 (작업 0511 · #666 7 · 8 · 10번)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { FlightsPage } from "@/features/flights/flights-page";
import { setPathname } from "../../mocks/next-navigation";
import { airfare, fxMonthly, travel } from "../_fixtures/flights";
import { byId, lines, overflowX, rect, round, spill } from "../_play/page";
import { at } from "../_play/viewport";

const meta = {
  title: "운영/flights/접은 폴드 270",
  parameters: { layout: "fullscreen" },
  globals: at(270),
  beforeEach: () => {
    window.scrollTo(0, 0);
    setPathname("/flights");
    return () => {
      setPathname("/currencies");
      window.scrollTo(0, 0);
    };
  },
  render: () => <FlightsPage travel={travel} fxMonthly={fxMonthly} airfare={airfare} />,
} satisfies Meta;
export default meta;

type Story = StoryObj;

const id = (name: string) => byId(document.body, name);
const all = (name: string) => [...document.querySelectorAll<HTMLElement>(`[data-testid="${name}"]`)];
const ready = async () => {
  await waitFor(() => expect(id("airfare-section")).toBeVisible());
  id("airfare-section").scrollIntoView();
};
const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]');

async function openSheet() {
  await ready();
  await waitFor(() => expect(id("airfare-more")).toBeVisible());
  await userEvent.click(id("airfare-more"));
  await waitFor(() => expect(dialog()).toBeVisible());
  await waitFor(() => expect(Math.abs(rect(dialog()!).bottom - window.innerHeight)).toBeLessThanOrEqual(1));
}
async function closed() {
  await waitFor(() => expect(dialog()).toBeNull());
  await waitFor(() => expect(id("airfare-more")).toHaveFocus());
  await expect(id("airfare-more")).toHaveAttribute("aria-expanded", "false");
}

export const CitySheet: Story = {
  name: "도시 더보기 · 아래에서 뜨는 시트 · 닫기 세 가지 · 초점 · 아래 안 밀림",
  play: async () => {
    await ready();
    const where = () => [rect(id("airfare-pass")).top + window.scrollY, rect(id("airfare-section")).height].map(round);
    const before = where();
    await openSheet();
    await expect(id("airfare-more")).toHaveAttribute("aria-expanded", "true");
    await expect(dialog()!).toHaveAccessibleName(/\S/);
    await expect(rect(dialog()!).left).toBeLessThanOrEqual(1);
    await expect(rect(dialog()!).right).toBeGreaterThanOrEqual(window.innerWidth - 1);
    await expect(dialog()!.contains(document.activeElement)).toBe(true);
    await expect(spill(dialog()!)).toEqual([]);
    await expect(where()).toEqual(before);
    await userEvent.keyboard("{Escape}");
    await closed();
    await openSheet();
    await userEvent.click(document.elementFromPoint(window.innerWidth / 2, 20) as HTMLElement);
    await closed();
    await openSheet();
    await userEvent.click(dialog()!.querySelector<HTMLElement>("[data-side-close]")!);
    await closed();
    await expect(where()).toEqual(before);
  },
};

export const CitySheetChoose: Story = {
  name: "도시 더보기 시트 · 고르면 닫히고 그 도시",
  play: async () => {
    await openSheet();
    const city = [...dialog()!.querySelectorAll<HTMLElement>("[data-airport]")].find((e) => e.getAttribute("aria-pressed") !== "true")!;
    const airport = city.dataset.airport!;
    await userEvent.click(city);
    await waitFor(() => expect(dialog()).toBeNull());
    await waitFor(() => expect(document.querySelector(`[data-testid="airfare-chip"][data-airport="${airport}"]`)).toHaveAttribute("aria-pressed", "true"));
  },
};

// 시트를 연 채로 끝냄 — 대비 · 대화 상자 이름은 스토리 axe 가 확인
export const CitySheetOpen: Story = { name: "도시 더보기 시트 열림 · 대비와 이름", play: openSheet };

export const Legend: Story = {
  name: "달력 범례 · 숫자 판 · 글자 안 꺾임",
  play: async () => {
    await ready();
    const box = id("airfare-legend");
    box.scrollIntoView({ block: "center" });
    const items = [...box.querySelectorAll("li")];
    await expect(items.length).toBeGreaterThan(0);
    for (const item of items) await expect(lines(item), item.textContent!).toBe(1);
    for (const sample of all("airfare-sample")) await expect(lines(sample), sample.textContent!).toBeLessThanOrEqual(1);
    await expect(spill(box)).toEqual([]);
  },
};

export const Calendar: Story = {
  name: "세로 달력 · '오늘' 한 줄 · 좌우 여백 같음",
  play: async () => {
    await ready();
    const days = () => all("airfare-day").filter((d) => d.checkVisibility() && rect(d).width > 0);
    await waitFor(() => expect(days().length).toBeGreaterThan(0));
    days()[0].scrollIntoView({ block: "center" });
    const today = [...days()[0].querySelectorAll<HTMLElement>("*")].find((e) => e.children.length === 0 && e.textContent!.trim() === "오늘")!;
    await expect(today).toBeVisible();
    await expect(lines(today)).toBe(1);
    await expect(spill(days()[0])).toEqual([]);
    const first = rect(days()[0]);
    await expect(Math.abs(first.left - (document.documentElement.clientWidth - first.right))).toBeLessThanOrEqual(1);
    await expect(overflowX()).toBeLessThanOrEqual(0);
  },
};

/** 달력 구역의 마지막 글 아래끝에서 그래프 카드 위끝까지 */
const gap = () => {
  const bottoms = [...id("airfare-section").querySelectorAll<HTMLElement>("*")]
    .filter((e) => e.checkVisibility({ checkVisibilityCSS: true }) && rect(e).height > 1 && e.children.length === 0 && e.textContent!.trim())
    .map((e) => rect(e).bottom);
  return rect(id("flights-ticket")).top - Math.max(...bottoms);
};
const space = (want: number): Story["play"] => async () => {
  await ready();
  await waitFor(() => expect(id("flights-ticket")).toBeInTheDocument());
  await waitFor(() => expect(Math.abs(gap() - want)).toBeLessThanOrEqual(4));
};
export const SectionGap: Story = { name: "달력 안내 글 ~ 그래프 카드 간격 96 @design", play: space(96) };
export const SectionGapWide: Story = {
  name: "1280 · 그래프 카드 위 여백 96 그대로 @design",
  globals: at(1280),
  play: async () => {
    await ready();
    await expect(getComputedStyle(id("flights-back")).paddingTop).toBe("96px");
  },
};
