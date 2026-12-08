// 통화 "다른 나라 통화 보기" 버튼 · 패널 — e2e currency-sidebar · currency-browse-hidden 에서 옮김 (작업 0508)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { fullMotion } from "../_play/motion";
import { byId, overflowX, rect } from "../_play/page";
import { pixel, at } from "../_play/viewport";
import { codes } from "../_fixtures/currencies";
import { CurrencyPage, onPath } from "./page";

const meta = { title: "운영/currencies/다른 통화 패널", parameters: { layout: "fullscreen" }, globals: at(1280), beforeEach: onPath("/currencies/USD"), render: () => <CurrencyPage code="USD" /> } satisfies Meta;
export default meta;

type Story = StoryObj;
type Play = NonNullable<Story["play"]>;

// 패널은 열면 body 로 옮겨 그려져 문서 전체에서 찾음
const doc = () => document.body;
const panel = () => byId(doc(), "currency-sidebar");
const button = () => byId(doc(), "currency-more");
const links = () => [...byId(doc(), "currency-side-list").querySelectorAll("a[href^='/currencies/']")];
async function open() {
  await userEvent.click(button());
  await waitFor(() => expect(panel()).toBeVisible());
  await expect(button()).toHaveAttribute("aria-expanded", "true");
}
async function closed() {
  await waitFor(() => expect(panel()).not.toBeVisible(), { timeout: 4000 });
  await expect(button()).toHaveAttribute("aria-expanded", "false");
}

const buttonShape: Play = async () => {
  await expect(rect(button()).height).toBeGreaterThanOrEqual(44);
  await expect(overflowX()).toBeLessThanOrEqual(0);
  await expect(getComputedStyle(button()).borderTopStyle).toBe("solid");
  await expect(parseFloat(getComputedStyle(button()).borderTopWidth)).toBeGreaterThanOrEqual(1);
};
export const Button: Story = { name: "버튼 모양 · 누르는 자리", play: buttonShape };
export const ButtonPhone: Story = { name: "버튼 모양 · 휴대폰", ...pixel, play: buttonShape };

export const Opened: Story = {
  name: "열림 · 이름 · 안내 · 지금 통화",
  play: async () => {
    await open();
    await expect(panel()).toHaveAttribute("role", "dialog");
    await expect(panel()).toHaveAccessibleName(/다른 나라 통화/);
    await expect(panel().textContent).toContain("다른 나라 통화");
    await expect(byId(doc(), "currency-side-date").textContent).toMatch(/\d{4}-\d{2}-\d{2}/);
    await expect(byId(doc(), "currency-side-hint").textContent).toContain("90일 최고보다 많이 내린 순서 · 누르면 그 통화로 바뀝니다");
    await expect(byId(doc(), "currency-backdrop")).toBeVisible();
    const current = panel().querySelectorAll('[aria-current="page"]');
    await expect(current).toHaveLength(1);
    await expect(current[0].getAttribute("href")).toMatch(/\/currencies\/USD\/?$/);
    const background = (el: Element) => getComputedStyle(el).backgroundColor;
    const other = [...panel().querySelectorAll('[data-testid="currency-side-row"]')].find((r) => !r.hasAttribute("aria-current"))!;
    await expect(background(current[0])).not.toBe(background(other));
    await expect(background(current[0]).endsWith(", 0)")).toBe(false);
  },
};

export const Focus: Story = {
  name: "초점은 패널 안 · Esc · ✕ 로 닫으면 버튼으로",
  play: async () => {
    await open();
    await waitFor(() => expect(panel().contains(document.activeElement)).toBe(true));
    for (let i = 0; i < 40; i++) {
      await userEvent.tab();
      await expect(panel().contains(document.activeElement)).toBe(true);
    }
    for (let i = 0; i < 5; i++) {
      await userEvent.tab({ shift: true });
      await expect(panel().contains(document.activeElement)).toBe(true);
    }
    await userEvent.keyboard("{Escape}");
    await closed();
    await waitFor(() => expect(button()).toHaveFocus());
    await open();
    await userEvent.click(byId(doc(), "currency-sidebar-close"));
    await closed();
    await waitFor(() => expect(button()).toHaveFocus());
  },
};

export const ClosedList: Story = {
  name: "닫힌 동안 목록은 DOM 에만 · 열면 한 번씩",
  beforeEach: onPath("/currencies/MYR"),
  render: () => <CurrencyPage code="MYR" />,
  play: async () => {
    const inPanel = () => within(panel()).queryAllByRole("link");
    await expect(links()).toHaveLength(codes.length);
    await expect(panel()).not.toBeVisible();
    await expect(byId(doc(), "currency-side-list")).not.toBeVisible();
    await expect(inPanel()).toHaveLength(0);
    await expect(within(doc()).queryAllByRole("dialog")).toHaveLength(0);
    await expect(within(doc()).queryByRole("heading", { name: "다른 나라 통화" })).toBeNull();
    const read = within(doc()).queryAllByRole("link").filter((a) => /\/currencies\/[A-Z]{3}/.test(a.getAttribute("href") ?? ""));
    await expect(read.length).toBeLessThan(codes.length + 12);
    await open();
    await expect(byId(doc(), "currency-side-list")).toBeVisible();
    await expect(inPanel()).toHaveLength(codes.length);
    await userEvent.keyboard("{Escape}");
    await closed();
    await expect(inPanel()).toHaveLength(0);
    await expect(links()).toHaveLength(codes.length);
  },
};

// 페이지는 자주 묻는 질문 → 출처 줄로 끝남 — 그 사이에 통화 링크 · 표가 없음
const pageEnd: Play = async () => {
  const faq = rect(byId(doc(), "currency-faq"));
  const foot = rect([...document.querySelectorAll("footer")].at(-1)!);
  await expect(foot.top).toBeGreaterThanOrEqual(faq.bottom);
  const between = [...document.querySelectorAll("a[href^='/currencies/']")].filter((a) => {
    const r = rect(a);
    return r.width > 0 && r.height > 0 && r.top >= faq.bottom && r.bottom <= foot.top;
  });
  await expect(between).toHaveLength(0);
  await expect(foot.top - faq.bottom).toBeLessThan(260);
};
export const PageEnd: Story = { name: "페이지 끝은 질문 → 출처", beforeEach: onPath("/currencies/MYR"), render: () => <CurrencyPage code="MYR" />, play: pageEnd };
export const PageEndPhone: Story = { ...PageEnd, name: "페이지 끝 · 휴대폰", ...pixel };

// e2e currency-sidebar 에서 옮김 (작업 0510)
const codeOf = (href: string | null) => (href ?? "").replace(/\/+$/, "").split("/").pop();
export const Flags: Story = {
  name: "버튼의 국기 = 목록 앞 네 통화 순서",
  play: async () => {
    const flags = [...button().querySelectorAll('[data-testid="currency-more-flag"]')].map((e) => e.getAttribute("data-currency"));
    await open();
    const rows = [...panel().querySelectorAll('[data-testid="currency-side-row"]')].map((r) => codeOf((r.matches("a") ? r : r.querySelector("a"))!.getAttribute("href")));
    await expect(flags).toHaveLength(4);
    await expect(flags).toEqual(rows.slice(0, 4));
  },
};

const moving = () => document.getAnimations().filter((a) => a.playState === "running" && Number(a.effect!.getComputedTiming().duration) > 1 && a.effect!.getComputedTiming().iterations !== Infinity);
export const OpenReduced: Story = {
  name: "움직임 줄이기 — 열자마자 최종 크기(진행 중 움직임 없음)",
  play: async () => {
    await open();
    await expect(moving()).toHaveLength(0);
    await expect(Math.abs(rect(panel()).width - 440)).toBeLessThanOrEqual(1);
  },
};
export const OpenMoving: Story = {
  name: "움직임 있음 — 2초 안에 목록이 보이고 · 닫으면 2초 안에 사라짐",
  beforeEach: () => {
    const back = [fullMotion(), onPath("/currencies/USD")()];
    return () => back.reverse().forEach((f) => f?.());
  },
  play: async () => {
    await open();
    await waitFor(() => expect(byId(doc(), "currency-side-list")).toBeVisible(), { timeout: 2000 });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(panel()).not.toBeVisible(), { timeout: 2000 });
  },
};

export const KeysKeepScroll: Story = {
  name: "패널 안에서 스페이스 · 화살표 · PageDown · End 를 눌러도 뒤 화면 그대로",
  play: async () => {
    window.scrollTo(0, 240);
    const y0 = window.scrollY;
    await expect(y0).toBeGreaterThan(0);
    button().click();
    await waitFor(() => expect(panel()).toBeVisible());
    await userEvent.click(byId(doc(), "currency-side-hint"));
    // 가짜 키는 브라우저 기본 스크롤을 내지 않으므로, 눌린 키가 막혔는지(preventDefault)와 위치를 함께 봄
    for (const key of [" ", "ArrowDown", "PageDown", "End", "ArrowUp", "PageUp"]) {
      const e = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
      (document.activeElement ?? panel()).dispatchEvent(e);
      await expect([key, e.defaultPrevented]).toEqual([key, true]);
      await expect(window.scrollY).toBe(y0);
    }
    await userEvent.keyboard("{Escape}");
    await closed();
    await expect(window.scrollY).toBe(y0);
  },
};
