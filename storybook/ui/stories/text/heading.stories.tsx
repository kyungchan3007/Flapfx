import type { Meta, StoryObj } from "@storybook/react-vite";
import { Eyebrow, SectionTitle, SubTitle, Title } from "@hav/ui/text/heading";

const meta = { title: "범용/text/Heading" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => (
    <div className="grid gap-4">
      <Eyebrow>작은 제목</Eyebrow>
      <Title>큰 제목</Title>
      <SectionTitle>구간 제목</SectionTitle>
      <SubTitle>작은 구역 제목</SubTitle>
    </div>
  ),
};
