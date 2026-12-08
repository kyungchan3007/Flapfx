import type { Meta, StoryObj } from "@storybook/react-vite";
import { NavBar } from "@hav/ui/layout/nav-bar";

const meta = { title: "범용/layout/NavBar" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <NavBar title="Flapfx" links={[{ href: "#fx", label: "환율", current: true }, { href: "#trip", label: "여행 타이밍" }]} />,
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <NavBar title="Flapfx" links={[]} />,
};

// 폭에 따라 배치가 달라지는 곳은 경계 폭 스토리를 따로 둠 — 실행기가 폭을 돌지 않음 (작업 0513)
export const Default1280: Story = { ...Default, name: "기본 · 1280", globals: { viewport: { value: "w1280", isRotated: false } } };
