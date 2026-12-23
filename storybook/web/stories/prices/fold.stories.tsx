// 접은 폴드 270 폭 — 노선 카드 하루 예산 (작업 0511 · #666 11번)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { PricePage } from "@/features/prices/price-page";
import { countryTargets } from "@/features/prices/country/country-view";
import { levels, levelsOk, side, signalsOk } from "../_fixtures/prices";
import { openMore } from "../_play/more";
import { byId, lines, overflowX, rect, spill } from "../_play/page";
import { at, custom } from "../_play/viewport";
import { Country, Prices, onPrices } from "./page";

const meta = {
  title: "운영/prices/접은 폴드 270",
  parameters: { layout: "fullscreen" },
  globals: at(270),
  beforeEach: onPrices("/prices"),
  render: () => <Prices />,
} satisfies Meta;
export default meta;

type Story = StoryObj;

export const DailyBudget: Story = {
  name: "하루 예산 · 라벨 위 금액 아래 · 금액은 카드 안 한 줄",
  play: async () => {
    await waitFor(() => expect(byId(document.body, "route-section")).toBeVisible());
    const amounts = () => [...document.querySelectorAll<HTMLElement>('[data-testid="route-row-budget"]')].filter((e) => e.checkVisibility());
    await waitFor(() => expect(amounts().length).toBeGreaterThan(0));
    for (const amount of amounts()) {
      amount.scrollIntoView({ block: "center" });
      const label = amount.previousElementSibling as HTMLElement;
      const card = amount.parentElement!.parentElement!;
      await expect(label).toHaveTextContent("하루 예산");
      await waitFor(() => expect(rect(amount).top).toBeGreaterThanOrEqual(rect(label).bottom - 1));
      await expect(lines(amount)).toBe(1);
      await expect(spill(card), `카드 오른쪽 ${rect(card).right} · 비율 글 오른쪽 ${rect(card.querySelector('[data-testid="route-row-pct"]')!).right}`).toEqual([]);
      await expect(rect(card).right).toBeLessThanOrEqual(window.innerWidth + 0.5);
    }
  },
};
// 두 줄은 359 미만(접은 폴드 · max-[359px])에서만 — 360 이상은 운영 그대로 라벨 옆에 금액 (12-08 사용자 결정 · 적용 폭 정리)
export const DailyBudget320: Story = { ...DailyBudget, name: "320 · 하루 예산 두 줄", globals: at(320) };
export const DailyBudget358: Story = { ...DailyBudget, name: "358 · 하루 예산 두 줄", ...custom(358) };

const oneRow: Story["play"] = async () => {
  await waitFor(() => expect(byId(document.body, "route-section")).toBeVisible());
  const amounts = () => [...document.querySelectorAll<HTMLElement>('[data-testid="route-row-budget"]')].filter((e) => e.checkVisibility());
  await waitFor(() => expect(amounts().length).toBeGreaterThan(0));
  for (const amount of amounts()) {
    amount.scrollIntoView({ block: "center" });
    const label = amount.previousElementSibling as HTMLElement;
    await expect(label).toHaveTextContent("하루 예산");
    await waitFor(() => expect(rect(amount).left).toBeGreaterThanOrEqual(rect(label).right - 1));
    await expect(rect(amount).top).toBeLessThan(rect(label).bottom);
    await expect(lines(amount)).toBe(1);
    await expect(spill(amount.parentElement!.parentElement!)).toEqual([]);
  }
};
export const DailyBudget360: Story = { name: "360 · 하루 예산 라벨 옆 금액 그대로", ...custom(360), play: oneRow };
export const DailyBudget390: Story = { name: "390 · 하루 예산 라벨 옆 금액 그대로", globals: at(390), play: oneRow };

// 숫자 칸 규칙(shared/facts)은 나라 물가 머리에도 걸림
const countryCells = async () => {
  await waitFor(() => expect(byId(document.body, "country-facts")).toBeVisible());
  const box = byId(document.body, "country-facts");
  const grid = box.querySelector(".facts-st")!;
  const cells = [...grid.children] as HTMLElement[];
  return { box, tops: new Set(cells.map((e) => Math.round(rect(e).top))).size };
};
const inJapan = { beforeEach: onPrices("/prices/JPN"), render: () => <Country code="JPN" /> };

export const CountryFacts: Story = {
  name: "나라 물가 숫자 칸 · 카드 안 · 두 줄",
  ...inJapan,
  play: async () => {
    const { box, tops } = await countryCells();
    await expect(spill(box)).toEqual([]);
    await expect(tops).toBe(2);
  },
};
export const CountryFactsWide: Story = {
  name: "1280 · 나라 물가 숫자 칸 한 줄 그대로",
  ...inJapan,
  globals: at(1280),
  play: async () => {
    await expect((await countryCells()).tops).toBe(1);
  },
};

// 한국 줄의 긴 글 "기준이 되는 나라입니다" 도 카드 안 — 들어가지 않으면 아랫줄
export const KoreaRow: Story = {
  name: "375 · 한국 줄 안내 글은 카드 안",
  globals: at(375),
  play: async () => {
    await waitFor(() => expect(byId(document.body, "route-section")).toBeVisible());
    const row = document.querySelector<HTMLElement>('[data-testid="route-row"][data-country="KR"]')!;
    row.scrollIntoView({ block: "center" });
    if (row.getAttribute("aria-expanded") !== "true") await userEvent.click(row);
    const more = document.getElementById(row.getAttribute("aria-controls")!)!;
    await waitFor(() => expect(more).toBeVisible());
    const note = byId(more, "route-row-pct");
    await expect(note).toHaveTextContent("기준이 되는 나라입니다");
    await waitFor(() => expect(spill(more.firstElementChild!)).toEqual([]));
  },
};
export const KoreaRow270: Story = { ...KoreaRow, name: "270 · 한국 줄 안내 글은 카드 안", globals: at(270) };

export const Names: Story = {
  name: "노선 나라 이름 한 줄 · 묶음 목록 줄은 안 넘침 (4번)",
  play: async () => {
    await waitFor(() => expect(byId(document.body, "route-section")).toBeVisible());
    const rows = [...document.querySelectorAll<HTMLElement>('[data-testid="route-row"]')].filter((e) => e.checkVisibility());
    await expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      const name = row.querySelector<HTMLElement>("span.flex-1")!;
      await expect(lines(name), name.textContent!).toBe(1);
      // 국기는 원 안에서 잘라 보이는 것이 원래 모양이라 이름 · 값만 확인
      await expect(spill(name)).toEqual([]);
      await expect(rect(name.nextElementSibling!).right).toBeLessThanOrEqual(rect(row).right + 1);
    }
    // 휴대폰은 묶음 목록이 시트에 모두 펼쳐 있음 (작업 0643)
    if (window.innerWidth < 640) {
      const sheet = await openMore("bands");
      const items = [...sheet.querySelectorAll<HTMLElement>('[data-testid="price-bands"] li')].filter((e) => e.checkVisibility());
      await expect(items.length).toBeGreaterThan(0);
      for (const item of items) await expect(spill(item)).toEqual([]);
      return;
    }
    // 묶음 목록은 펼치면 한 목록(price-merged)으로 합쳐짐
    await userEvent.click(byId(document.body, "fold-bar").querySelector("button")!);
    await waitFor(() => expect(byId(document.body, "price-merged")).toBeVisible());
    const merged = [...byId(document.body, "price-merged").querySelectorAll<HTMLElement>("li")].filter((e) => e.checkVisibility());
    await expect(merged.length).toBeGreaterThan(0);
    for (const item of merged) await expect(spill(item)).toEqual([]);
  },
};
export const Names320: Story = { ...Names, name: "320 · 노선 이름 · 묶음 목록 (4번 경계)", globals: at(320) };

// 작업 0619 — 통화별 페이지의 첫 제목은 그 통화를 쓰는 나라 기준 · 다른 통화 나라를 골라 둬도 바뀌지 않음
const currencyTitle = (code: string, title: RegExp, width: 270 | 320 | 390): Story => ({
  name: `${width} · ${code} 첫 제목 — 그 통화 나라 · 넘침 없음`,
  globals: at(width),
  beforeEach: onPrices(`/prices/currency/${code}`, { country: "IND", city: "DEL", budget: 1000000 }),
  render: () => <PricePage levels={levelsOk} signals={signalsOk} side={side} currency={code} />,
  play: async () => {
    const h1 = await waitFor(() => {
      const el = document.querySelector<HTMLElement>('[data-surface="dark"] h1');
      if (!el) throw new Error("첫 제목 없음");
      return el;
    });
    await document.fonts.ready;
    await waitFor(() => expect(h1).toHaveTextContent(title));
    await expect(h1).not.toHaveTextContent("인도");
    await waitFor(() => expect(spill(h1)).toEqual([]));
    await expect(h1.scrollWidth).toBeLessThanOrEqual(h1.clientWidth + 1);
    await expect(overflowX()).toBeLessThanOrEqual(0);
  },
});
export const TitleJPY270 = currencyTitle("JPY", /엔화 쓰는 일본은 한국보다 22% 저렴합니다/, 270);
export const TitleEUR270 = currencyTitle("EUR", /유로 쓰는 나라 중 .+[이가] 가장 저렴합니다/, 270);
export const TitleEUR320 = currencyTitle("EUR", /유로 쓰는 나라 중 .+[이가] 가장 저렴합니다/, 320);

// 작업 0619 — 접힌 나라의 링크도 첫 화면 HTML 에 있음 · 보이지 않고 낭독 · 초점에서 빠짐
const hiddenLinks: Story["play"] = async () => {
  const bands = await waitFor(() => byId(document.body, "price-bands"));
  const links = () => [...bands.querySelectorAll<HTMLAnchorElement>('section a[href^="/prices/"]')];
  await waitFor(() => expect(links().length).toBeGreaterThan(0));
  await expect(new Set(links().map((a) => a.getAttribute("href"))).size).toBe(countryTargets(levels).length);
  // 휴대폰은 구역 전체가 접힘 — 링크는 HTML 에만 (작업 0643)
  if (window.innerWidth < 640) {
    await expect(bands).not.toBeVisible();
    return;
  }
  const hidden = links().filter((a) => !a.checkVisibility());
  await expect(hidden.length).toBeGreaterThan(0);
  for (const a of hidden) {
    await expect(a.textContent).not.toBe("");
    await expect(a.closest("li")!.getClientRects()).toHaveLength(0);
    a.focus();
    await expect(document.activeElement).not.toBe(a);
  }
  const read = within(bands).getAllByRole("link");
  await expect(hidden.filter((a) => read.includes(a))).toEqual([]);
  // 보이는 마지막 줄 아래에는 선이 없음 — 숨은 줄이 뒤에 있어도
  for (const list of bands.querySelectorAll("section ul")) {
    const last = [...list.children].filter((li) => li.checkVisibility()).at(-1)!;
    await expect(getComputedStyle(last).borderBottomWidth).toBe("0px");
  }
};
export const HiddenLinks270: Story = { name: "270 · 접힌 나라 링크 — HTML 에만 · 선 없음", play: hiddenLinks };
export const HiddenLinks1280: Story = { name: "1280 · 접힌 나라 링크 — HTML 에만 · 선 없음", globals: at(1280), play: hiddenLinks };
