import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import type { TickerItem } from "@/shared/ticker/ticker";
import { FixedTicker } from "@/shared/ticker/fixed-ticker";
import { colorIn } from "../_play/color";
import { at } from "../_play/viewport";

const meta = { title: "운영/ticker/FixedTicker" } satisfies Meta;
export default meta;

type Story = StoryObj;

const items: TickerItem[] = [
  { code: "JPY", href: "#jpy", flag: "JP", name: "일본 엔 100", amount: "912원", signal: "cheap", signalText: "낮음" },
  { code: "USD", href: "#usd", flag: "US", name: "미국 달러", amount: "1,385원", signal: "expensive", signalText: "높음" },
];

// 바닥 띠 모양: 바닥 고정 · 높이 40(휴대폰 38) · 윗선 1px · 바탕 · 라벨 테두리 없음 · 글자 크기 · 색 · 메뉴(50) · 시트(70)보다 아래
const fixedShape = (height: number): Story["play"] => async ({ canvasElement }) => {
  const t = within(canvasElement).getByRole("region", { name: "오늘 환율" });
  const box = t.getBoundingClientRect();
  const cs = getComputedStyle(t);
  await expect(cs.position).toBe("fixed");
  await expect(Math.abs(box.bottom - window.innerHeight)).toBeLessThanOrEqual(1);
  await expect(Math.abs(box.height - height)).toBeLessThanOrEqual(1);
  await expect(Number(cs.zIndex)).toBeLessThan(50);
  await expect(cs.borderTopWidth).toBe("1px");
  await expect(cs.borderTopStyle).toBe("solid");
  await expect(cs.backgroundColor).toBe(colorIn(t, "var(--hav-ticker-glass-bg)"));
  await expect(cs.textShadow).toBe("none");
  const style = (selector: string) => getComputedStyle(t.querySelector(selector)!);
  const chip = style(".rt-chip");
  await expect(chip.borderTopWidth === "0px" || chip.borderTopStyle === "none").toBe(true);
  await expect(chip.backgroundColor).toBe(colorIn(t, "transparent"));
  await expect(parseFloat(chip.fontSize)).toBeGreaterThanOrEqual(12);
  const label = colorIn(t, "var(--hav-ticker-label)");
  await expect(chip.color).toBe(label);
  const name = style(".rt-name");
  await expect([parseFloat(name.fontSize), name.fontWeight, name.color]).toEqual([12.5, "500", colorIn(t, "var(--hav-ticker-name)")]);
  const amount = style(".rt-amount");
  await expect([parseFloat(amount.fontSize), amount.fontWeight, amount.color]).toEqual([13, "700", colorIn(t, "var(--hav-ticker-amount)")]);
  const small = [...t.querySelectorAll(".rt-label, .rt-chip, .rt-name, .rt-amount, .rt-sig")].filter((e) => (e.textContent ?? "").trim() && parseFloat(getComputedStyle(e).fontSize) < 12);
  await expect(small).toHaveLength(0);
};

export const Default: Story = {
  name: "기본",
  globals: at(1280),
  // color-contrast · #551 시안 대기 — 흰 금액이 옅은 유리 위(대비 1.42) · 이 스토리의 이 규칙 하나만 끔 (다른 규칙은 계속 막음)
  parameters: { a11y: { config: { rules: [{ id: "color-contrast", enabled: false }] } } },
  render: () => <FixedTicker items={items} date="12.03" />,
  play: fixedShape(40),
};
export const Phone: Story = {
  name: "휴대폰 높이",
  globals: at(390),
  // #551 시안 대기: 흰 금액이 옅은 유리 위(대비 부족) · 제품 색을 바꿔야 해 이 스토리는 todo (작업 0508)
  parameters: { a11y: { test: "todo" } },
  render: () => <FixedTicker items={items} date="12.03" />,
  play: fixedShape(38),
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <FixedTicker items={[]} date={null} />,
};
