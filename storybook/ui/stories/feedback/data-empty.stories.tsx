import type { Meta, StoryObj } from "@storybook/react-vite";
import { DataEmpty } from "@hav/ui/feedback/data-empty";

const meta = { title: "범용/feedback/DataEmpty" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <DataEmpty kind="pending" checked="12월 3일 확인" title="오늘 자료를 아직 받지 못했습니다" reason="발표 전입니다." links={[{ label: "지난 환율 보기", href: "#" }]} />,
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <DataEmpty title="자료가 없습니다" links={[]} />,
};
export const Missing: Story = {
  name: "오류",
  render: () => <DataEmpty kind="missing" title="자료를 받지 못했습니다" reason="제공 기관 응답이 없습니다." links={[{ label: "홈으로", href: "#" }]} />,
};
