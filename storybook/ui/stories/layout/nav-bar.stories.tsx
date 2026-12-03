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
