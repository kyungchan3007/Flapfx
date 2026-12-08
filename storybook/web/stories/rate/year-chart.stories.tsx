import type { Meta, StoryObj } from "@storybook/react-vite";
import { YearChart } from "@/shared/rate/year-chart";
import { at } from "../_play/viewport";

const meta = { title: "운영/rate/YearChart" } satisfies Meta;
export default meta;

type Story = StoryObj;

const rates = Array.from({ length: 12 }, (_, i) => ({ date: `2026-${String(i + 1).padStart(2, "0")}-15`, baseRate: 900 + ((i * 37) % 90) }));

export const Default: Story = {
  name: "기본",
  render: () => <YearChart rates={rates} unitText="원" average={945} lastTone="cheap" />,
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <YearChart rates={[]} unitText="원" />,
};

// 폭에 따라 배치가 달라지는 곳은 경계 폭 스토리를 따로 둠 — 실행기가 폭을 돌지 않음 (작업 0513)
export const Default1280: Story = { ...Default, name: "기본 · 1280", globals: at(1280) };
