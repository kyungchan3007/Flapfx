// 통화 화면의 낱개 확인 — e2e motion-light · rate-decimals · currency-table · flags · focus-ring 에서 옮김 (작업 0510)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { openMore } from "../_play/more";
import { expect, waitFor } from "storybook/test";
import { byId, overflowX, rect, spill } from "../_play/page";
import { at } from "../_play/viewport";
import { BrowseLayout } from "@/features/currencies/browse/browse-layout";
import { CurrencyDetail } from "@/features/currencies/detail/currency-detail";
import { changes, detailOf, latestAll, signalList } from "../_fixtures/currencies";
import { CurrencyPage, onPath } from "./page";

const meta = {
  title: "운영/currencies/표시 확인",
  parameters: { layout: "fullscreen" },
  globals: at(1280),
  beforeEach: onPath("/currencies/USD"),
  render: () => <CurrencyPage code="USD" />,
} satisfies Meta;
export default meta;
type Story = StoryObj;

const doc = () => document.body;
const id = (name: string) => byId(doc(), name);
const ready = () => waitFor(() => expect(id("currency-detail")).toBeVisible());
const num = (s: string | null | undefined) => Number((s ?? "").replace(/[^\d.]/g, ""));
const current = (root: Element) => [...root.querySelectorAll('a[aria-current="page"]')].map((a) => a.getAttribute("href"));

export const RangeStill: Story = {
  name: "움직임 줄이기 — 범위 카드 비행기는 바로 최종 자리 · 전환 없음",
  play: async () => {
    await ready();
    const plane = id("route-plane");
    plane.scrollIntoView();
    await waitFor(
      () => {
        const track = rect(plane.parentElement!);
        const r = rect(plane);
        return expect(Math.abs((r.left + r.width / 2 - track.left) / track.width - Number(plane.dataset.position))).toBeLessThanOrEqual(0.01);
      },
      { timeout: 500 },
    );
    for (const d of getComputedStyle(plane).transitionDuration.split(",")) await expect(parseFloat(d)).toBeLessThanOrEqual(0.001);
    window.scrollTo(0, 0);
  },
};

export const SameValue: Story = {
  name: "큰 환율 숫자 = 1년 그래프 끝 말풍선 값",
  play: async () => {
    await ready();
    const big = id("big-rate").querySelector<HTMLElement>('[data-testid="count-up"]')!;
    const end = await waitFor(() => id("chart-end-value"));
    await expect(num(end.getAttribute("data-final"))).toBeCloseTo(num(big.dataset.final), 1);
  },
};

export const ListCurrent: Story = {
  name: "통화 표 — 지금 통화 줄 하나만 표시 · 줄은 그 통화 상세 링크",
  beforeEach: onPath("/currencies"),
  render: () => <CurrencyPage code="USD" />,
  play: async () => {
    const table = await waitFor(() => id("currency-list"));
    await expect(current(table)).toEqual(["/currencies/USD"]);
    await expect(table.querySelector('a[href="/currencies/JPY"]')).not.toBeNull();
  },
};
export const DetailCurrent: Story = {
  name: "통화 상세 — 둘러보기 표 · 사이드 목록 둘 다 지금 통화 표시 · 제목 옆 svg 국기",
  beforeEach: onPath("/currencies/JPY"),
  render: () => <CurrencyPage code="JPY" />,
  play: async () => {
    await ready();
    await expect(document.querySelectorAll('[data-testid="currency-list"]')).toHaveLength(1);
    await expect(current(id("currency-list"))).toEqual(["/currencies/JPY"]);
    await expect(current(id("currency-side-list"))).toEqual(["/currencies/JPY"]);
    const flag = id("currency-kicker").querySelector("svg")!;
    await expect(flag).toBeVisible();
    await expect(flag.querySelector("title")?.textContent).toContain("국기");
    await expect(id("currency-detail").textContent).not.toMatch(/\p{Regional_Indicator}/u);
  },
};
export const EuroFlag: Story = {
  name: "유로 상세 — 제목 옆 EU 국기 svg",
  beforeEach: onPath("/currencies/EUR"),
  render: () => <CurrencyPage code="EUR" />,
  play: async () => {
    await ready();
    const flag = id("currency-kicker").querySelector("svg")!;
    await expect(flag).toBeVisible();
    await expect(flag.querySelector("title")?.textContent ?? flag.getAttribute("aria-label")).toMatch(/유로|EU|유럽/);
  },
};

export const MouseNoRing: Story = {
  name: "마우스로 누르면 초점 고리가 없음",
  play: async () => {
    await ready();
    const button = await waitFor(() => id("year-flow").querySelector<HTMLElement>("button[aria-pressed]")!);
    button.scrollIntoView({ block: "center" });
    // 실제 마우스로 눌러야 :focus-visible 판정이 됨
    const { userEvent } = await import("vitest/browser");
    await userEvent.click(button);
    await expect(button.matches(":focus-visible")).toBe(false);
    const s = getComputedStyle(button);
    await expect(s.outlineStyle === "none" || parseFloat(s.outlineWidth) === 0).toBe(true);
    window.scrollTo(0, 0);
  },
};

// 작업 0540 (#745) — 순서: 나라 물가 링크 → 둘러보기 표 → 자주 묻는 질문
const browseOrder: NonNullable<Story["play"]> = async () => {
  await ready();
  const link = [...id("currency-detail").parentElement!.querySelectorAll("a")].find((a) => a.textContent?.includes("이 통화 쓰는 나라 물가 보기"))!;
  const faq = id("currency-faq");
  let table = id("currency-list");
  await document.fonts.ready;
  // 휴대폰은 표가 접혀 "더 보기" 시트 안 — 본문은 물가 링크 → 더 보기 → 질문 (작업 0643)
  if (window.innerWidth < 640) {
    await expect(table).not.toBeVisible();
    await expect(rect(link).bottom, "물가 링크 아래 더 보기").toBeLessThanOrEqual(rect(id("more-section")).top);
    await expect(rect(id("more-section")).bottom, "더 보기 아래 질문").toBeLessThanOrEqual(rect(faq).top);
    table = (await openMore("browse")).querySelector<HTMLElement>('nav[aria-label="통화 목록"]')!;
    for (const row of table.querySelectorAll<HTMLElement>('[data-testid="currency-row"]')) await expect(spill(row)).toEqual([]);
    return;
  }
  await expect(rect(link).bottom, "물가 링크 아래 표").toBeLessThanOrEqual(rect(table).top);
  await expect(rect(table).bottom, "표 아래 자주 묻는 질문").toBeLessThanOrEqual(rect(faq).top);
  await expect(Boolean(table.compareDocumentPosition(faq) & Node.DOCUMENT_POSITION_FOLLOWING), "읽는 순서도 같음").toBe(true);
  await expect(overflowX(), "가로 넘침 없음").toBeLessThanOrEqual(0);
  for (const row of table.querySelectorAll<HTMLElement>('[data-testid="currency-row"]')) await expect(spill(row)).toEqual([]);
};
export const BrowseOrder: Story = { name: "둘러보기 표 자리 — 물가 링크 → 표 → 자주 묻는 질문", beforeEach: onPath("/currencies/JPY"), render: () => <CurrencyPage code="JPY" />, play: browseOrder };
export const BrowseOrderPhone: Story = { ...BrowseOrder, name: "둘러보기 표 자리 · 390", globals: at(390) };
export const BrowseOrderFold: Story = { ...BrowseOrder, name: "둘러보기 표 자리 · 270", globals: at(270) };

export const NoRate: Story = {
  name: "오늘 환율이 없는 빈 화면 — 둘러보기 표로 다른 통화에 갈 수 있음 · 390",
  globals: at(390),
  beforeEach: onPath("/currencies/JPY"),
  render: () => (
    <BrowseLayout latest={{ ok: true, data: latestAll }} signals={{ ok: true, data: signalList }} changes={{ ok: true, data: changes }}>
      <CurrencyDetail {...detailOf("JPY")} rate={null} />
    </BrowseLayout>
  ),
  play: async () => {
    const table = await waitFor(() => id("currency-list"));
    await expect(document.querySelector('[data-testid="currency-faq"]')).toBeNull();
    await expect(current(table)).toEqual(["/currencies/JPY"]);
    await expect(table.querySelector('a[href="/currencies/USD"]')).not.toBeNull();
    await expect(overflowX()).toBeLessThanOrEqual(0);
  },
};
