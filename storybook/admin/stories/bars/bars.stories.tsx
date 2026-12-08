import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bars } from "../../../../apps/admin/src/shared/ui/bars/bars";

const meta = { title: "어드민/bars/Bars" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <Bars rows={[{ label: "네이버 검색", value: 120, pct: 100, text: "120" }, { label: "직접 방문", value: 45, pct: 38, text: "45" }]} />,
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <Bars rows={[]} />,
};

// 폭에 따라 배치가 달라지는 곳은 경계 폭 스토리를 따로 둠 — 실행기가 폭을 돌지 않음 (작업 0513)
export const Default1280: Story = { ...Default, name: "기본 · 1280", globals: { viewport: { value: "w1280", isRotated: false } } };
