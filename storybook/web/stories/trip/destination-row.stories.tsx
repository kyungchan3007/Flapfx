import type { Meta, StoryObj } from "@storybook/react-vite";
import { DestinationRow } from "@/shared/trip/destination-row";

const meta = { title: "운영/trip/DestinationRow" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <DestinationRow city="도쿄" currency="엔 100" rate="912원" signal="cheap" percentile={0.12} position={0.2} />,
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <DestinationRow city="도쿄" signal={null} />,
};
