import type { Meta, StoryObj } from "@storybook/react-vite";
import { Section } from "@hav/ui/layout/section";

const meta = { title: "범용/layout/Section" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <Section eyebrow="환율" title="오늘의 흐름">최근 1년과 비교합니다.</Section>,
};
export const Dark: Story = {
  name: "파랑 바탕",
  render: () => <Section surface="dark" eyebrow="환율" title="오늘의 흐름">최근 1년과 비교합니다.</Section>,
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <Section />,
};

// 폭에 따라 배치가 달라지는 곳은 경계 폭 스토리를 따로 둠 — 실행기가 폭을 돌지 않음 (작업 0513)
export const Default1280: Story = { ...Default, name: "기본 · 1280", globals: { viewport: { value: "w1280", isRotated: false } } };
