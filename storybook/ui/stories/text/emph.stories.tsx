import type { Meta, StoryObj } from "@storybook/react-vite";
import { Emph, EmphText } from "@hav/ui/text/emph";

const meta = { title: "범용/text/Emph" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <p><Emph>912원</Emph></p>,
};
export const Expensive: Story = {
  name: "비쌈",
  render: () => <p><EmphText text="평균보다 8% 비쌉니다" /></p>,
};
export const Sea: Story = {
  name: "파랑 바탕",
  render: () => (
    <div data-surface="dark" className="bg-surface p-6 text-fg">
      <p><EmphText bg="sea" underline countUp text="평균보다 8% 낮습니다" /></p>
    </div>
  ),
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <p><EmphText text="" /></p>,
};
