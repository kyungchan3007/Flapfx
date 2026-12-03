import type { Meta, StoryObj } from "@storybook/react-vite";
import { OutageNotice } from "@/shared/outage/outage-notice";

const meta = { title: "운영/outage/OutageNotice" } satisfies Meta;
export default meta;

type Story = StoryObj;

// 장애 안내는 지금 꺼져 있어(OUTAGE = null) 아무것도 그리지 않음
export const Empty: Story = {
  name: "빈 값 · 장애 없음",
  render: () => <OutageNotice show />,
};
