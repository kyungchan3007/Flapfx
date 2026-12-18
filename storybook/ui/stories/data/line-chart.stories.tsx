import type { Meta, StoryObj } from "@storybook/react-vite";
import { LineChart } from "@hav/ui/data/line-chart";
import { expect, waitFor } from "storybook/test";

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

// 폭에 따라 배치가 달라지는 곳은 경계 폭 스토리를 따로 둠 — 실행기가 폭을 돌지 않음 (작업 0513)
export const Default1280: Story = { ...Default, name: "기본 · 1280", globals: { viewport: { value: "w1280", isRotated: false } } };

// 작업 0617 — 점이 화면 폭보다 훨씬 많아도 줄여 그림 · 최고 점은 원본 자리
const MANY = Array.from({ length: 5000 }, (_, i) => ({ x: i, v: i === 3210 ? 190 : 100 + Math.sin(i / 90) * 30 + ((i * 13) % 7) }));
export const ManyPoints: Story = {
  name: "점이 아주 많음 — 폭만큼만 그림",
  render: () => (
    <LineChart
      aria="점 5000개"
      x={[0, 4999]}
      y={{ min: 0, max: 200, ticks: [{ v: 0, t: "0" }, { v: 100, t: "100" }, { v: 200, t: "200" }] }}
      xTicks={[{ x: 0, label: "처음" }, { x: 4999, label: "끝" }]}
      series={[{ id: "many", color: "var(--hav-pin-ink)", points: MANY, area: 0.2 }]}
      marks={[{ series: "many", index: 3210, kind: "max", text: "최고 190", place: "top", tone: "red" }]}
    />
  ),
  play: async () => {
    const one = (s: string) => document.querySelector<SVGElement>(s)!;
    await waitFor(() => expect(one('[data-testid="chart-line"]')).not.toBeNull());
    await waitFor(async () => {
      const width = Number(one('[data-testid="line-chart"]').getAttribute("viewBox")!.split(" ")[2]);
      const d = one('[data-testid="chart-line"]').getAttribute("d")!;
      await expect(d.match(/C/g)!.length).toBeLessThanOrEqual(width);
      const [x, y] = one('[data-testid="chart-mark"]').getAttribute("transform")!.match(/translate\(([\d.]+) ([\d.]+)\)/)!.slice(1).map(Number);
      await expect(d).toContain(`${x.toFixed(1)},${y.toFixed(1)}`);
    });
  },
};
