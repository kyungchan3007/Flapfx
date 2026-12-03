import type { Meta, StoryObj } from "@storybook/react-vite";
import { SignalPin } from "@/shared/signal/signal-pin";

const meta = { title: "운영/signal/SignalPin" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => (
    <div className="flex gap-3">
      <SignalPin signal="cheap" percentile={0.12} />
      <SignalPin signal="normal" />
      <SignalPin signal="expensive" pct={6.1} />
    </div>
  ),
};
