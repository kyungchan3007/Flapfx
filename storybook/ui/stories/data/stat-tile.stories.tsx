import type { Meta, StoryObj } from "@storybook/react-vite";
import { StatTile } from "@hav/ui/data/stat-tile";

const meta = { title: "범용/data/StatTile" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <dl><StatTile label="오늘 환율" value="912원" sub="100엔 기준" /></dl>,
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <dl><StatTile label="오늘 환율" value="자료 없음" /></dl>,
};
