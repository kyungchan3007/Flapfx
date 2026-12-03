import type { Meta, StoryObj } from "@storybook/react-vite";
import { LineChart } from "@hav/ui/data/line-chart";

const meta = { title: "범용/data/LineChart" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => (
    <LineChart
      aria="월별 지수 · 1월 98, 6월 112, 12월 104"
      x={[1, 12]}
      y={{ min: 90, max: 120, ticks: [{ v: 90, t: "90" }, { v: 105, t: "105" }, { v: 120, t: "120" }] }}
      xTicks={[{ x: 1, label: "1월" }, { x: 6, label: "6월" }, { x: 12, label: "12월" }]}
      series={[{ id: "index", color: "var(--hav-pin-ink)", points: [{ x: 1, v: 98 }, { x: 6, v: 112 }, { x: 12, v: 104 }] }]}
    />
  ),
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <LineChart aria="자료 없음" x={[1, 12]} y={{ min: 0, max: 1, ticks: [] }} xTicks={[]} series={[]} />,
};
