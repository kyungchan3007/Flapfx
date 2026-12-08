import type { Meta, StoryObj } from "@storybook/react-vite";
import { Panel, Stamp } from "../../../../apps/admin/src/shared/ui/panel/panel";

const meta = { title: "어드민/panel/Panel" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => (
    <Panel id="visits" title="방문" meta={<Stamp live>방금 갱신</Stamp>}>
      <p>오늘 방문 120</p>
    </Panel>
  ),
};
export const Empty: Story = {
  name: "빈 값",
  render: () => (
    <Panel id="empty" title="방문">
      <p>자료 없음</p>
    </Panel>
  ),
};

// 폭에 따라 배치가 달라지는 곳은 경계 폭 스토리를 따로 둠 — 실행기가 폭을 돌지 않음 (작업 0513)
export const Default1280: Story = { ...Default, name: "기본 · 1280", globals: { viewport: { value: "w1280", isRotated: false } } };
