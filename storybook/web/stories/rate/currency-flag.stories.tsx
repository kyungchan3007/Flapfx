import type { Meta, StoryObj } from "@storybook/react-vite";
import { CurrencyFlag } from "@/shared/rate/currency-flag";

const meta = { title: "운영/rate/CurrencyFlag" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <CurrencyFlag currency="JPY" />,
};
export const Empty: Story = {
  name: "빈 값 · 모르는 통화",
  render: () => <CurrencyFlag currency="XXX" />,
};
