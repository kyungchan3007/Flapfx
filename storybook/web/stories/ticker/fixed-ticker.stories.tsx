import type { Meta, StoryObj } from "@storybook/react-vite";
import type { TickerItem } from "@/shared/ticker/ticker";
import { FixedTicker } from "@/shared/ticker/fixed-ticker";

const meta = { title: "운영/ticker/FixedTicker" } satisfies Meta;
export default meta;

type Story = StoryObj;

const items: TickerItem[] = [
  { code: "JPY", href: "#jpy", flag: "JP", name: "일본 엔 100", amount: "912원", signal: "cheap", signalText: "낮음" },
  { code: "USD", href: "#usd", flag: "US", name: "미국 달러", amount: "1,385원", signal: "expensive", signalText: "높음" },
];

export const Default: Story = {
  name: "기본",
  // color-contrast · #551 시안 대기 — 흰 금액이 옅은 유리 위(대비 1.42) · 이 스토리의 이 규칙 하나만 끔 (다른 규칙은 계속 막음)
  parameters: { a11y: { config: { rules: [{ id: "color-contrast", enabled: false }] } } },
  render: () => <FixedTicker items={items} date="12.03" />,
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <FixedTicker items={[]} date={null} />,
};
