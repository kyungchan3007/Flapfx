import type { Meta, StoryObj } from "@storybook/react-vite";
import type { TickerItem } from "@/shared/ticker/ticker";
import { RateTicker } from "@/shared/ticker/rate-ticker";

const meta = {
  title: "운영/ticker/RateTicker",
  // 쓰는 화면처럼 파란(어두운) 바탕 위에 — 글래스 칸 · 띠
  decorators: [
    (Story) => (
      <div data-surface="dark" className="bg-surface p-4 text-fg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta;
export default meta;

type Story = StoryObj;

const items: TickerItem[] = [
  { code: "JPY", href: "#jpy", flag: "JP", name: "일본 엔 100", amount: "912원", signal: "cheap", signalText: "낮음" },
  { code: "USD", href: "#usd", flag: "US", name: "미국 달러", amount: "1,385원", signal: "expensive", signalText: "높음" },
];

export const Default: Story = {
  name: "기본",
  render: () => <RateTicker items={items} date="12.03" variant="hero" />,
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <RateTicker items={[]} date={null} variant="hero" />,
};
