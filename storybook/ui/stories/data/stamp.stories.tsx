import type { Meta, StoryObj } from "@storybook/react-vite";
import { Stamp } from "@hav/ui/data/stamp";

const meta = { title: "범용/data/Stamp" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => (
    <div data-surface="dark" className="bg-surface p-6 text-fg">
      <Stamp>환전하기 좋은 때</Stamp>
    </div>
  ),
};
