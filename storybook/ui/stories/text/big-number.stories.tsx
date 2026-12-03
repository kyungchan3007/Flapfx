import type { Meta, StoryObj } from "@storybook/react-vite";
import { BigNumber } from "@hav/ui/text/big-number";

const meta = { title: "범용/text/BigNumber" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <BigNumber label="100엔" value="912" unit="원" />,
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <BigNumber label="100엔" value="자료 없음" />,
};
