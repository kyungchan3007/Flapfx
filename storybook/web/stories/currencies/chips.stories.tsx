// 통화 국기 칩 · 더보기 시트 · 상자 — e2e currency-chips-mobile · currency-chips 에서 옮김 (작업 0508)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { byId, overflowX, rect } from "../_play/page";
import { at } from "../_play/viewport";
import { codes } from "../_fixtures/currencies";
import { CurrencyPage, onPath } from "./page";

const SAVED = codes.slice(0, 5);
const errors: string[] = [];
const meta = {
  title: "운영/currencies/칩 · 더보기",
  parameters: { layout: "fullscreen" },
  globals: at(390),
  beforeEach: onPath(`/currencies/${SAVED[0]}`, SAVED),
  render: () => <CurrencyPage code={SAVED[0]} />,
} satisfies Meta;
export default meta;

type Story = StoryObj;

const doc = () => document.body;
const more = () => byId(doc(), "chip-more");
const sheet = () => document.querySelector<HTMLElement>('[data-testid="chip-sheet"]');
const ready = () => waitFor(() => expect(byId(doc(), "currency-chips")).toBeVisible());
const inSheet = () => Boolean(document.activeElement?.closest('[data-testid="chip-sheet"]'));
async function open() {
  await ready();
  // 더보기는 칩 폭을 잰 뒤에 생길 수 있어 기다림 (작업 0513)
  await waitFor(() => expect(more()).toBeVisible());
  await userEvent.click(more());
  await waitFor(() => expect(sheet()).toBeVisible());
}
async function closed() {
  await waitFor(() => expect(!sheet() || sheet()!.getClientRects().length === 0).toBe(true), { timeout: 4000 });
  await waitFor(() => expect(more()).toHaveFocus());
  await expect(more()).toHaveAttribute("aria-expanded", "false");
}

export const Sheet: Story = {
  name: "더보기 이름 · 카드 2열 · 초점 · 닫기",
  play: async () => {
    await ready();
    await expect(more()).toHaveAccessibleName("더보기 +3 · 통화 3개 더 보기");
    await expect(more()).toHaveAttribute("aria-haspopup", "dialog");
    await expect(more()).toHaveAttribute("aria-expanded", "false");
    await open();
    await expect(more()).toHaveAttribute("aria-expanded", "true");
    const items = [...document.querySelectorAll('[data-testid="chip-sheet-item"]')];
    const boxes = items.map(rect);
    await waitFor(() => expect(rect(sheet()!).bottom).toBeGreaterThanOrEqual(window.innerHeight - 1));
    await expect(new Set(boxes.map((b) => Math.round(b.left))).size).toBe(2);
    await expect(Math.round(boxes[0].top)).toBe(Math.round(boxes[1].top));
    await expect(Math.abs(boxes[0].width - boxes[1].width)).toBeLessThanOrEqual(1);
    for (const item of items) {
      await expect((item.textContent ?? "").replace(/\s+/g, " ").trim()).toMatch(/[A-Z]{3}\s*\S/);
      await expect(item.querySelector("svg, img, [data-testid*=flag]")).not.toBeNull();
    }
    for (let i = 0; i < 12; i++) {
      await userEvent.tab({ shift: i % 4 === 3 });
      await expect(inSheet()).toBe(true);
    }
    await userEvent.keyboard("{Escape}");
    await closed();
    await open();
    await userEvent.click(document.elementFromPoint(195, 40)!);
    await closed();
    await open();
    await userEvent.click(byId(doc(), "chip-sheet-close"));
    await closed();
    more().focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(sheet()).toBeVisible());
    await waitFor(() => expect(inSheet()).toBe(true));
    await userEvent.keyboard("{Escape}");
    await closed();
  },
};

// 시트를 연 채로 끝냄 — 대비 · 대화 상자 이름 · 보이는 글과 이름은 스토리 axe 가 확인
export const SheetOpen: Story = {
  name: "시트 열림 · 대비와 이름",
  parameters: { a11y: { config: { rules: [{ id: "label-content-name-mismatch", enabled: true }] } } },
  play: open,
};

// 넓은 화면: 칩 줄 · 상자 가로 넘침 0
export const Box: Story = {
  name: "넓은 화면 · 상자 가로 넘침 없음",
  globals: at(1280),
  beforeEach: () => {
    // 그리기부터 상자를 여는 동안의 콘솔 오류를 모음
    errors.length = 0;
    const original = console.error;
    console.error = (...args: unknown[]) => {
      errors.push(args.map(String).join(" "));
      original(...args);
    };
    const reset = onPath("/currencies/GBP", ["GBP", "SGD", "AUD", "MYR", "CNH", "JPY", "USD"])();
    return () => {
      console.error = original;
      reset();
    };
  },
  render: () => <CurrencyPage code="GBP" />,
  play: async () => {
    await ready();
    await expect(overflowX()).toBeLessThanOrEqual(1);
    await userEvent.click(more());
    await waitFor(() => expect(byId(doc(), "chip-box")).toBeVisible());
    await expect(overflowX()).toBeLessThanOrEqual(1);
    await expect(rect(byId(doc(), "chip-box")).right).toBeLessThanOrEqual(window.innerWidth + 1);
    await expect(errors).toEqual([]);
  },
};
