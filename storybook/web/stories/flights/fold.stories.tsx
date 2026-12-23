// 접은 폴드 270 폭 — 도시 더보기 시트 · 달력 범례 · 세로 달력 (작업 0511 · #666 7 · 8 · 10번)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { FlightsPage } from "@/features/flights/flights-page";
import { setPathname } from "../../mocks/next-navigation";
import { airfare, fxMonthly, travel } from "../_fixtures/flights";
import { openMore } from "../_play/more";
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

/** 휴대폰은 날짜 띠가 접혀 있어 "출발일별 가격" 시트 안에서 봄 (작업 0642) */
const days = async (): Promise<ParentNode> => {
  await ready();
  return window.innerWidth < 640 ? openMore("days") : document;
};
const legendItems = async () => {
  const root = await days();
  const box = root.querySelector<HTMLElement>('[data-testid="airfare-legend"]')!;
  box.scrollIntoView({ block: "center" });
  const items = [...box.querySelectorAll("li")];
  await expect(items.length).toBeGreaterThanOrEqual(3);
  return { box, items };
};
const distinct = (values: number[]) => new Set(values.map((v) => Math.round(v))).size;

export const Legend: Story = {
  name: "달력 범례 · 숫자 판 · 글자 안 꺾임 · 두 칸씩 두 줄",
  play: async () => {
    const { box, items } = await legendItems();
    for (const item of items) await expect(lines(item), item.textContent!).toBe(1);
    for (const sample of box.querySelectorAll<HTMLElement>('[data-testid="airfare-sample"]')) await expect(lines(sample), sample.textContent!).toBeLessThanOrEqual(1);
    await expect(distinct(items.map((e) => rect(e).left))).toBe(2);
    await expect(distinct(items.map((e) => rect(e).top))).toBe(2);
    await expect(spill(box)).toEqual([]);
  },
};
export const LegendWide: Story = {
  name: "1280 · 달력 범례 한 줄 그대로",
  globals: at(1280),
  play: async () => {
    const { items } = await legendItems();
    await expect(distinct(items.map((e) => rect(e).top))).toBe(1);
  },
};

export const Calendar: Story = {
  name: "세로 달력 · '오늘' 한 줄 · 줄 안 좌우 여백 같음",
  play: async () => {
    const root = await days();
    const all = (name: string) => [...root.querySelectorAll<HTMLElement>(`[data-testid="${name}"]`)];
    // 달력은 가장 저렴한 날이 있는 쪽으로 가로로 넘겨져 있어, 화면 안에 보이는 줄로 잼
    const shown = () => all("airfare-day").filter((d) => d.checkVisibility() && rect(d).width > 0 && rect(d).left >= 0 && rect(d).right <= window.innerWidth);
    await waitFor(() => expect(shown().length).toBeGreaterThan(0));
    shown()[0].scrollIntoView({ block: "center", inline: "nearest" });
    for (const day of shown()) {
      const row = rect(day);
      const parts = [...day.children].map(rect).filter((r) => r.width > 0);
      const [left, right] = [Math.min(...parts.map((r) => r.left)) - row.left, row.right - Math.max(...parts.map((r) => r.right))];
      await expect(Math.abs(left - right), `${left} · ${right}`).toBeLessThanOrEqual(2);
      await expect(spill(day)).toEqual([]);
    }
    // '오늘' 줄이 다른 쪽에 있어도 글 줄 수는 그려진 그대로 잼
    const today = all("airfare-day-wd").find((e) => e.textContent!.trim() === "오늘")!;
    await expect(today).toBeDefined();
    await expect(lines(today)).toBe(1);
    await expect(overflowX()).toBeLessThanOrEqual(0);
  },
};

/** 휴대폰 칸 사이 여백 — 달력 구역 아래에서 "더 보기" 묶음까지 (접은 칸 · 작업 0642) */
export const SectionGap: Story = {
  name: "달력 구역과 더 보기 묶음 사이 24px 이하",
  play: async () => {
    await ready();
    await expect(id("flights-back")).not.toBeVisible();
    const more = id("more-section");
    await expect(rect(more).top - rect(id("airfare-section")).bottom).toBeLessThanOrEqual(24);
  },
};
export const SectionGapWide: Story = {
  name: "1280 · 그래프 카드 위 여백 96 그대로 @design",
  globals: at(1280),
  play: async () => {
    await ready();
    await expect(getComputedStyle(id("flights-back")).paddingTop).toBe("96px");
  },
};
