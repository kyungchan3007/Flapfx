// 작업 0629 (#908) — 통화 화면 휴대폰: 둘러보기 표는 앞 5줄 + "N개 통화 모두 보기" → 지금 있는 "다른 나라 통화" 시트 (구현 전에는 FAIL 이 정상)
//   testid: currency-all(표 아래 버튼) · currency-row · currency-more(큰 버튼) · currency-sidebar(시트) · currency-sidebar-close · currency-side-list
import type { Meta, StoryObj } from "@storybook/react-vite";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, userEvent, waitFor } from "storybook/test";
import { BrowseLayout } from "@/features/currencies/browse/browse-layout";
import { CurrencyDetail } from "@/features/currencies/detail/currency-detail";
import { codes, changes, detailOf, latestAll, signalList } from "../_fixtures/currencies";
import { byId, lines, overflowX, rect } from "../_play/page";
import { at, custom } from "../_play/viewport";
import { CurrencyPage, onPath } from "./page";

const meta = { title: "운영/currencies/둘러보기 5줄 · 모두 보기(휴대폰)", parameters: { layout: "fullscreen" }, globals: at(390), beforeEach: onPath("/currencies/USD"), render: () => <CurrencyPage code="USD" /> } satisfies Meta;
export default meta;
type Story = StoryObj;

const doc = () => document.body;
const rows = () => [...byId(doc(), "currency-list").querySelectorAll<HTMLElement>('[data-testid="currency-row"]')];
const shownRows = () => rows().filter((r) => r.checkVisibility());
const all = () => byId(doc(), "currency-all");
const more = () => byId(doc(), "currency-more");
const panel = () => document.querySelector<HTMLElement>('[data-testid="currency-sidebar"]');
const faqTop = () => Math.round(rect(byId(doc(), "currency-faq")).top + window.scrollY);
const opened = async () => {
  await waitFor(() => expect(panel()).not.toBeNull());
  await waitFor(() => expect(panel()).toBeVisible());
};
const closed = async () => {
  await waitFor(() => expect(panel() === null || !panel()!.checkVisibility()).toBe(true), { timeout: 4000 });
};

export const Five: Story = {
  name: "390 · 표는 앞 5줄 · 순서 그대로 · 나머지는 DOM 에만 · 접근성 트리에서 빠짐",
  play: async () => {
    await expect(rows()).toHaveLength(codes.length);
    await expect(shownRows()).toHaveLength(5);
    await expect(rows().slice(0, 5).every((r) => r.checkVisibility())).toBe(true);
    for (const r of rows().slice(5)) await expect(getComputedStyle(r).display).toBe("none");
    await expect(overflowX()).toBeLessThanOrEqual(0);
  },
};

export const Button: Story = {
  name: "390 · 표 아래 \"25개 통화 모두 보기\" · 숫자는 통화 수 · 높이 44 이상 · 한 줄",
  play: async () => {
    await expect(all()).toBeVisible();
    await expect(all()).toHaveTextContent(`${codes.length}개 통화 모두 보기`);
    await expect(rect(all()).height).toBeGreaterThanOrEqual(43);
    await expect(lines(all())).toBe(1);
    await expect(all()).toHaveAttribute("aria-haspopup", "dialog");
    await expect(all().hasAttribute("aria-expanded")).toBe(false); // 열린 동안 뒤 화면은 모달이 가림
    const last = shownRows().at(-1)!;
    await expect(rect(all()).top).toBeGreaterThanOrEqual(rect(last).bottom);
    await expect(rect(all()).top - rect(last).bottom).toBeLessThanOrEqual(40);
  },
};

export const OpenClose: Story = {
  name: "390 · 눌러 열면 25개 통화 시트 · scrollY 그대로 · 닫으면 초점이 이 버튼",
  play: async () => {
    all().scrollIntoView({ block: "center" });
    const y = window.scrollY;
    const faq = faqTop();
    await userEvent.click(all());
    await opened();
    await expect(panel()).toHaveAttribute("role", "dialog");
    await expect(panel()).toHaveAccessibleName(/다른 나라 통화/);
    await expect(byId(doc(), "currency-side-list").querySelectorAll("a[href^='/currencies/']")).toHaveLength(codes.length);
    await expect(Math.abs(window.scrollY - y)).toBeLessThanOrEqual(1);
    await userEvent.keyboard("{Escape}");
    await closed();
    await waitFor(() => expect(all()).toHaveFocus());
    await expect(Math.abs(window.scrollY - y)).toBeLessThanOrEqual(1);
    await expect(Math.abs(faqTop() - faq), "아래 위치").toBeLessThanOrEqual(1);
    await expect(shownRows()).toHaveLength(5); // 닫은 뒤에도 5줄
  },
};

export const CloseButton: Story = {
  name: "390 · ✕ 로 닫으면 초점이 이 버튼",
  play: async () => {
    all().scrollIntoView({ block: "center" });
    await userEvent.click(all());
    await opened();
    await userEvent.click(byId(doc(), "currency-sidebar-close"));
    await closed();
    await waitFor(() => expect(all()).toHaveFocus());
  },
};

export const FromBigButton: Story = {
  name: "390 · 큰 버튼으로 열면 초점이 큰 버튼으로 (표 버튼과 섞이지 않음)",
  play: async () => {
    more().scrollIntoView({ block: "center" });
    await userEvent.click(more());
    await opened();
    await expect(more()).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{Escape}");
    await closed();
    await waitFor(() => expect(more()).toHaveFocus());
    await expect(more()).toHaveAttribute("aria-expanded", "false");
    // 이어서 표 버튼으로
    all().scrollIntoView({ block: "center" });
    await userEvent.click(all());
    await opened();
    await userEvent.keyboard("{Escape}");
    await closed();
    await waitFor(() => expect(all()).toHaveFocus());
  },
};

// 시트에서 통화를 고르면 그 통화로 바뀜 · 날아가는 국기 없음(휴대폰 시트)은 side-fly.stories 의 Sheet390 · switch.stories 가 봄

// 작업 0629 (#909 리뷰): 표 버튼으로 연 채 폭이 640 이상으로 넓어져 표 버튼이 사라지면(display: none) 닫을 때 초점은 큰 버튼 (폭을 바꾸는 대신 표 버튼을 숨기고 resize 를 보냄)
const widened = (how: "escape" | "close"): Story => ({
  name: `390 · 표 버튼으로 연 채 폭이 넓어져 버튼이 사라지면 ${how === "escape" ? "Esc" : "✕"} 로 닫을 때 초점이 큰 버튼`,
  play: async () => {
    all().scrollIntoView({ block: "center" });
    await userEvent.click(all());
    await opened();
    const button = all();
    button.style.display = "none";
    window.dispatchEvent(new Event("resize"));
    if (how === "escape") await userEvent.keyboard("{Escape}");
    else await userEvent.click(byId(doc(), "currency-sidebar-close"));
    await closed();
    await waitFor(() => expect(more()).toHaveFocus());
    button.style.display = "";
  },
});
export const WidenedEscape = widened("escape");
export const WidenedClose = widened("close");

// ── 오늘 환율을 못 받은 통화 · 5개 이하 · 넓은 화면
const frame = (children: React.ReactNode, latest = latestAll) => (
  <BrowseLayout latest={{ ok: true, data: latest }} signals={{ ok: true, data: signalList }} changes={{ ok: true, data: changes }}>
    {children}
  </BrowseLayout>
);
export const NoRate: Story = {
  name: "390 · 오늘 환율을 못 받은 통화 — 표 전체 25줄 · 버튼 없음",
  render: () => frame(<CurrencyDetail {...detailOf("USD")} rate={null} />),
  play: async () => {
    await expect(shownRows()).toHaveLength(codes.length);
    await expect(document.querySelector('[data-testid="currency-all"]')).toBeNull();
    await expect(overflowX()).toBeLessThanOrEqual(0);
  },
};
export const FiveOrLess: Story = {
  name: "390 · 통화가 5개 이하면 줄일 것이 없어 버튼도 없음",
  render: () => frame(<CurrencyDetail {...detailOf("USD")} />, { ...latestAll, rates: latestAll.rates.slice(0, 5) }),
  play: async () => {
    await expect(shownRows()).toHaveLength(5);
    await expect(document.querySelector('[data-testid="currency-all"]')).toBeNull();
  },
};
const wide = (width: number): Story => ({
  name: `${width} — 표 전체 25줄 · 모두 보기 버튼 없음`,
  ...custom(width),
  play: async () => {
    await expect(shownRows()).toHaveLength(codes.length);
    const button = document.querySelector<HTMLElement>('[data-testid="currency-all"]');
    await expect(!button || !button.checkVisibility()).toBe(true);
  },
});
export const Wide640 = wide(640);
export const Wide1280 = wide(1280);

const fits = (width: number): Story => ({
  name: `${width} — 5줄 · 버튼 · 넘침 없음`,
  ...custom(width),
  play: async () => {
    await expect(shownRows()).toHaveLength(5);
    await expect(lines(all())).toBe(1);
    await expect(overflowX()).toBeLessThanOrEqual(0);
  },
});
export const Fit270 = fits(270);
export const Fit320 = fits(320);
export const Fit359 = fits(359);

export const ServerHtml: Story = {
  name: "서버 HTML · 통화 링크 25개 · 접은 줄도 모두 있음",
  play: async () => {
    const html = renderToStaticMarkup(frame(<CurrencyDetail {...detailOf("USD")} />));
    const dom = new DOMParser().parseFromString(html, "text/html");
    await expect(dom.querySelectorAll('nav[aria-label="통화 목록"] a[href^="/currencies/"]')).toHaveLength(codes.length);
    await expect(dom.querySelectorAll('[data-testid="currency-row"]')).toHaveLength(codes.length);
  },
};
