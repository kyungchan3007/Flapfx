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
