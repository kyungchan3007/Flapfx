import type { Meta, StoryObj } from "@storybook/react-vite";
import { DestinationRow } from "@/shared/trip/destination-row";
import { at } from "../_play/viewport";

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

// 폭에 따라 배치가 달라지는 곳은 경계 폭 스토리를 따로 둠 — 실행기가 폭을 돌지 않음 (작업 0513)
export const Default1280: Story = { ...Default, name: "기본 · 1280", globals: at(1280) };
