// 접은 폴드 270 폭 — 통화 둘러보기 표 · 다른 나라 통화 목록의 이름 (작업 0511 · #666 4번)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { inMore } from "../_play/fold";
import { rect, spill } from "../_play/page";
import { at, custom } from "../_play/viewport";
import { CurrencyPage, onPath } from "./page";

const meta = {
  title: "운영/currencies/접은 폴드 270",
  parameters: { layout: "fullscreen" },
  globals: at(270),
  beforeEach: onPath("/currencies"),
  render: () => <CurrencyPage code="USD" />,
} satisfies Meta;
export default meta;

type Story = StoryObj;

/** 이름이 줄임표로 잘리지 않고 · 줄 안에 있음 */
const whole = async (rows: HTMLElement[]) => {
  await expect(rows.length).toBeGreaterThan(0);
  for (const row of rows) {
    const name = row.querySelector<HTMLElement>('[data-testid="currency-name"]')!;
    await expect(name.scrollWidth, name.textContent!).toBeLessThanOrEqual(name.clientWidth + 1);
    await expect(spill(row)).toEqual([]);
  }
};
const shown = (testid: string) => [...document.querySelectorAll<HTMLElement>(`[data-testid="${testid}"]`)].filter((e) => e.checkVisibility());
/** 휴대폰은 둘러보기 표가 시트 안 (작업 0643) */
const table = async () => {
  await waitFor(() => expect(document.querySelector('[data-testid="currency-row"]')).not.toBeNull());
  await inMore("browse");
  await waitFor(() => expect(shown("currency-row").length).toBeGreaterThan(0));
};

export const Table: Story = {
  name: "둘러보기 표 · 이름 안 잘림",
  play: async () => {
    await table();
    await whole(shown("currency-row"));
  },
};

/** 지금 보는 통화 줄 — 아랫줄 금액이 이름 줄의 국기와 같은 세로선이고 왼쪽 3px 선과 겹치지 않음 (작업 0622 · #893) */
export const CurrentInset: Story = {
  name: "270 · 지금 보는 통화 줄 · 금액이 왼쪽 선과 안 겹침",
  beforeEach: onPath("/currencies/CAD"),
  render: () => <CurrencyPage code="CAD" />,
  play: async () => {
    await table();
    const rows = shown("currency-row");
    const current = rows.map((r) => r.querySelector<HTMLElement>('[aria-current="page"]')).find(Boolean)!;
    await expect(current).not.toBeNull();
    const range = document.createRange();
    range.selectNodeContents(current.querySelector('[data-testid="currency-rate"]')!);
    const amount = range.getBoundingClientRect();
    const flag = rect(current.querySelector("span[aria-hidden]")!);
    await expect(Math.abs(amount.left - flag.left)).toBeLessThanOrEqual(1);
    await expect(amount.left - rect(current).left).toBeGreaterThan(3);
    await expect(Math.round(rect(current).height)).toBe(70);
    for (const row of rows) await expect(spill(row)).toEqual([]);
    await expect(document.documentElement.scrollWidth - document.documentElement.clientWidth).toBe(0);
  },
};

export const TablePhone: Story = {
  name: "390 · 이름과 환율은 같은 줄 그대로",
  globals: at(390),
  play: async () => {
    await table();
    for (const row of shown("currency-row")) {
      const [name, rate] = ["currency-name", "currency-rate"].map((n) => rect(row.querySelector(`[data-testid="${n}"]`)!));
      await expect(Math.abs(name.top + name.height / 2 - (rate.top + rate.height / 2))).toBeLessThanOrEqual(4);
    }
  },
};

export const Side: Story = {
  name: "다른 나라 통화 목록 · 이름 안 잘림",
  beforeEach: onPath("/currencies/USD"),
  render: () => <CurrencyPage code="USD" />,
  play: async () => {
    await waitFor(() => expect(shown("currency-more").length).toBeGreaterThan(0));
    const button = shown("currency-more")[0];
    button.scrollIntoView({ block: "center" });
    await userEvent.click(button);
    await waitFor(() => expect(shown("currency-side-row").length).toBeGreaterThan(0));
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeVisible());
    await whole(shown("currency-side-row"));
  },
};

// 경계 폭 — 359 이하만 두 줄이라 360 은 한 줄 배치에서도 이름이 온전해야 함
export const Table320: Story = { ...Table, name: "320 · 둘러보기 표 · 이름 안 잘림", globals: at(320) };
export const Table360: Story = { ...Table, name: "360 · 둘러보기 표 · 이름 안 잘림", ...custom(360) };
export const Side320: Story = { ...Side, name: "320 · 다른 나라 통화 목록 · 이름 안 잘림", globals: at(320) };
export const Side360: Story = { ...Side, name: "360 · 다른 나라 통화 목록 · 이름 안 잘림", ...custom(360) };
export const TableWide: Story = { ...TablePhone, name: "1280 · 이름과 환율은 같은 줄 그대로", globals: at(1280) };
