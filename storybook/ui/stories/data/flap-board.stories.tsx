import type { Meta, StoryObj } from "@storybook/react-vite";
import { FlapBoard } from "@hav/ui/data/flap-board";

const meta = { title: "범용/data/FlapBoard" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <FlapBoard cols={8} label="도쿄 100엔 912원" rows={[{ text: "도쿄", tone: "dest" }, { text: "912원", tone: "money" }]} />,
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <FlapBoard cols={8} label="자료 없음" rows={[{ text: null, tone: "dest" }, { text: null, tone: "money" }]} />,
};

// 폭에 따라 배치가 달라지는 곳은 경계 폭 스토리를 따로 둠 — 실행기가 폭을 돌지 않음 (작업 0513)
export const Default768: Story = { ...Default, name: "기본 · 768", globals: { viewport: { value: "w768", isRotated: false } } };
export const Default1280: Story = { ...Default, name: "기본 · 1280", globals: { viewport: { value: "w1280", isRotated: false } } };
