// 여행 물가 첫 면 · 예산 카드 — e2e prices-redesign · headline-countup · country-pick · a11y-name-match 에서 옮김 (작업 0508)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { frames, withClock } from "../../../ui/stories/_play/clock";
import { area, inMore } from "../_play/fold";
import { byId, overflowX, rect } from "../_play/page";
import { at, custom, pixel } from "../_play/viewport";
import { Prices, onPrices } from "./page";

const meta = {
  title: "운영/prices/첫 면 · 예산",
  parameters: { layout: "fullscreen" },
  globals: at(1280),
  beforeEach: onPrices("/prices"),
  render: () => <Prices />,
} satisfies Meta;
export default meta;

type Story = StoryObj;

const doc = () => document.body;
const id = (name: string) => byId(doc(), name);
const h1 = () => document.querySelector<HTMLElement>("#main h1")!;
const ready = () => waitFor(() => expect(id("price-bands")).toBeVisible());
/** 제목 글 줄마다의 위 끝 */
const lineTops = () => {
  const r = document.createRange();
  r.selectNodeContents(h1());
  const tops: number[] = [];
  for (const b of r.getClientRects()) if (b.height > 0 && !tops.some((t) => Math.abs(t - b.top) < b.height / 2)) tops.push(b.top);
  return tops;
};
const aligned = () => waitFor(() => expect(Math.abs(rect(id("budget")).top - Math.min(...lineTops()))).toBeLessThanOrEqual(4), { timeout: 8000 });

const onEdge = async () => {
  const [band, card] = [rect(id("prices-band")), rect(id("budget"))];
  await expect(band.bottom).toBeGreaterThan(card.top + 20);
  await expect(band.bottom).toBeLessThan(card.bottom - 20);
};

export const Wide: Story = {
  name: "넓은 화면 · 카드 자리 · 제목 · 노선 제목",
  play: async () => {
    await ready();
    await aligned();
    await onEdge();
    const card = rect(id("budget"));
    await expect(card.left).toBeGreaterThan(640);
    await expect(rect(id("route-title")).top).toBeGreaterThanOrEqual(card.bottom + 20);
    await expect(rect(h1()).right).toBeLessThanOrEqual(card.left + 1);
    await expect(lineTops().length).toBeGreaterThanOrEqual(2);
    await expect(lineTops().length).toBeLessThanOrEqual(4);
    await expect(rect(h1()).width).toBeLessThanOrEqual(parseFloat(getComputedStyle(h1()).fontSize) * 8);
  },
};
// 작업 0643: 휴대폰은 예산 카드를 접고 "더 보기" 시트에서 봄
export const EdgePhone: Story = {
  name: "휴대폰 · 카드는 접히고 시트에서 보임",
  ...pixel,
  play: async () => {
    await waitFor(() => expect(id("route-section")).toBeVisible());
    await expect(id("budget")).not.toBeVisible();
    const sheet = await inMore("budget");
    await expect(byId(sheet, "budget-total")).toBeVisible();
  },
};

export const Picked: Story = {
  name: "여행지를 고른 머리(일본) · 첫 줄 맞춤",
  beforeEach: onPrices("/prices", { country: "JPN", city: "도쿄", budget: 500000 }),
  play: async () => {
    await ready();
    await waitFor(() => expect(h1()).toHaveTextContent("일본은 한국보다"));
    await aligned();
    await expect(lineTops().length).toBeGreaterThanOrEqual(2);
  },
};

export const Sizes: Story = {
  name: "입력 칸 64 · 결과 48 · 여백 · 값 바꿔도 자리",
  play: async () => {
    await ready();
    const budget = id("budget");
    const heights = [...budget.querySelectorAll("select, input")].map((e) => rect(e).height);
    await expect(heights.length).toBeGreaterThanOrEqual(3);
    for (const h of heights) await expect(Math.abs(h - 64)).toBeLessThanOrEqual(3);
    await expect(Math.abs(parseFloat(getComputedStyle(id("budget-total")).fontSize) - 48)).toBeLessThanOrEqual(2);
    await expect(Math.abs(parseFloat(getComputedStyle(budget).paddingTop) - 28)).toBeLessThanOrEqual(2);
    await expect(Math.abs(parseFloat(getComputedStyle(budget).paddingLeft) - 30)).toBeLessThanOrEqual(2);
    const y0 = rect(budget).top;
    const select = within(budget).getByRole<HTMLSelectElement>("combobox");
    await userEvent.selectOptions(select, select.options[1]);
    const input = budget.querySelector("input")!;
    await userEvent.clear(input);
    await userEvent.type(input, "abc");
    await waitFor(() => expect(Math.abs(rect(id("budget")).top - y0)).toBeLessThanOrEqual(1));
    await expect(overflowX()).toBeLessThanOrEqual(0);
  },
};

// 화면 높이만 다른 스토리 — 간격이 폭마다 한 값이면 높이를 바꿔도 같음
const sized = (width: number, height: number, want: number): Story => ({
  name: `${width < 640 ? "파랑 면" : "예산 카드"} → 노선 제목 간격 ${want} (${width}×${height})`,
  globals: { viewport: { value: "sized", isRotated: false } },
  parameters: { viewport: { options: { sized: { name: `${width}×${height}`, styles: { width: `${width}px`, height: `${height}px` } } } } },
  play: async () => {
    await waitFor(() => expect(id("route-title")).toBeVisible());
    await waitFor(() => expect(window.innerHeight).toBe(height));
    // 휴대폰은 예산 카드가 접혀 파랑 면 끝에서 잼 (작업 0643)
    const above = () => rect(id(width < 640 ? "prices-band" : "budget")).bottom;
    await waitFor(() => expect(Math.abs(rect(id("route-title")).top - above() - want)).toBeLessThanOrEqual(1), { timeout: 4000 });
  },
});
export const RouteGapShort: Story = sized(1280, 720, 96);
export const RouteGapMid: Story = sized(1280, 900, 96);
export const RouteGapTall: Story = sized(1280, 1300, 96);
export const RouteGapPhoneShort: Story = sized(390, 700, 24);
export const RouteGapPhoneMid: Story = sized(390, 844, 24);
export const RouteGapPhoneTall: Story = sized(390, 915, 24);

export const RateChips: Story = {
  name: "환율 칩 낭독 이름",
  play: async () => {
    await ready();
    const chips = [...document.querySelectorAll<HTMLElement>('a[aria-label$="통화 상세"]')];
    await expect(chips.length).toBeGreaterThan(0);
    for (const chip of chips) {
      const text = chip.innerText.replace(/\s+/g, " ").trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      await expect(chip).toHaveAccessibleName(new RegExp(`^${text}\\s*·\\s*.+ 통화 상세$`));
    }
  },
};

const open = () => document.querySelector<HTMLElement>('[data-testid="pick-trip-other"]')!;
const dialog = () => within(doc()).queryByRole("dialog", { name: "어디로 떠나세요?" });

export const Sheet: Story = {
  name: "다른 나라 보기 시트 · 초점 · 검색 · 숫자 폭",
  beforeEach: onPrices("/prices", { country: "JPN", city: "도쿄", budget: 0 }),
  play: async () => {
    await ready();
    await waitFor(() => expect(open()).toBeVisible());
    await userEvent.click(open());
    await waitFor(() => expect(dialog()).toBeVisible());
    const d = within(dialog()!);
    await expect(dialog()).toHaveAttribute("aria-modal", "true");
    await expect(d.getAllByTestId("pick-chip").length).toBeGreaterThanOrEqual(6);
    const box = d.getByRole("combobox", { name: "여행지 검색" });
    await expect(box).toHaveFocus();
    await userEvent.type(box, "도");
    await expect(d.getAllByRole("option")[0]).toHaveTextContent("도쿄");
    await userEvent.keyboard("{ArrowDown}");
    await expect(box).toHaveAttribute("aria-activedescendant", expect.stringMatching(/.+/));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(dialog()).toBeNull());
    await expect(open()).toHaveFocus();

    await userEvent.click(open());
    await waitFor(() => expect(dialog()).toBeVisible());
    for (let i = 0; i < 25; i++) {
      await userEvent.tab();
      await expect(Boolean(document.activeElement?.closest('[role="dialog"]'))).toBe(true);
    }
    await withClock(async (clock) => {
      within(dialog()!).getAllByTestId("pick-chip")[1].click();
      await clock.advance(300, undefined, 50);
    });
    // 나라를 바꾸는 도중에도 숫자는 고정폭
    const walker = document.createTreeWalker(h1(), NodeFilter.SHOW_TEXT);
    let seen = 0;
    const bad: string[] = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!/\d/.test(n.textContent ?? "")) continue;
      seen++;
      if (!getComputedStyle(n.parentElement!).fontVariantNumeric.includes("tabular-nums")) bad.push(n.textContent!);
    }
    await expect(seen).toBeGreaterThan(0);
    await expect(bad).toEqual([]);
    await expect(h1()).toHaveTextContent("%");
  },
};

// e2e features 에서 옮김 (작업 0510)
const everyCountry: NonNullable<Story["play"]> = async () => {
  await waitFor(() => expect(byId(doc(), "route-section")).toBeVisible());
  await document.fonts.ready;
  const sheet = await inMore("budget"); // 휴대폰은 시트 안 (작업 0643)
  const id = (name: string) => byId(window.innerWidth < 640 ? sheet : area("budget"), name);
  const select = within(id("budget")).getByRole<HTMLSelectElement>("combobox");
  await userEvent.selectOptions(select, "THA");
  await frames();
  const height = rect(id("budget")).height;
  const codes = [...select.options].map((o) => o.value);
  await expect(codes.length).toBeGreaterThan(5);
  let checked = 0;
  for (const code of codes) {
    await userEvent.selectOptions(select, code);
    await frames();
    // 자료가 없는 나라는 "자료 없음" 안내가 대신 나옴 — 높이 비교 대상 아님
    if (!id("budget").querySelector('[data-testid="budget-total"]')) continue;
    checked++;
    await expect(id("budget-note").textContent, `${code} 기준 연도`).toMatch(/물가 \d{4}년 기준/);
    await expect(Math.abs(rect(id("budget")).height - height), `${code} 카드 높이`).toBeLessThanOrEqual(1);
  }
  await expect(checked).toBeGreaterThan(5);
};
export const EveryCountry: Story = { name: "나라를 모두 바꿔도 카드 높이 그대로 · 물가 기준 연도", globals: at(1280), play: everyCountry };
export const EveryCountryPhone: Story = { name: "휴대폰 390 · 나라를 모두 바꿔도 카드 높이 그대로", globals: at(390), play: everyCountry };

// 작업 0553 덧붙임: 노선 제목 아래 설명 줄은 한 줄 · 잘림 없음 (761 미만은 숨김 · 짧은 줄로 바뀜)
const routeNote = (): Play => async () => {
  await ready();
  const note = [...id("route-title").parentElement!.querySelectorAll("p")].find((p) => p.checkVisibility({ checkVisibilityCSS: true }))!;
  await expect(note.textContent).toBe("한국 물가 100 기준 · 나라별 여행 물가 · 하루 예산 · 환율 비교");
  const lh = parseFloat(getComputedStyle(note).lineHeight);
  await expect(rect(note).height).toBeLessThanOrEqual(lh * 1.5);
  await expect(note.scrollWidth - note.clientWidth).toBeLessThanOrEqual(1);
  await expect(rect(note).right).toBeLessThanOrEqual(window.innerWidth);
  await expect(overflowX()).toBeLessThanOrEqual(0);
};
type Play = NonNullable<Story["play"]>;
export const RouteNote770: Story = { name: "770 · 노선 설명 줄 한 줄 · 잘림 없음", ...custom(770, 900), play: routeNote() };
export const RouteNote1280: Story = { name: "1280 · 노선 설명 줄 한 줄 · 잘림 없음", play: routeNote() };
export const RouteNote1600: Story = { name: "1600 · 노선 설명 줄 한 줄 · 잘림 없음", ...custom(1600, 900), play: routeNote() };
