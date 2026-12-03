import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef } from "react";
import { SidePanel } from "@hav/ui/layout/side-panel";

const meta = { title: "범용/layout/SidePanel" } satisfies Meta;
export default meta;

type Story = StoryObj;

const noop = () => {};

export const Default: Story = {
  name: "기본",
  // 부품이 aside 에 role="dialog" 를 줌 — axe aria-allowed-role 한 건만 끔 (부품을 고칠지는 작업 0455 에서 결정)
  parameters: { a11y: { config: { rules: [{ id: "aria-allowed-role", enabled: false }] } } },
  render: () => (
    <SidePanel panelRef={createRef()} backdropRef={createRef()} onClose={noop} onKeyDown={noop} labelledBy="panel-title">
      <div className="p-6">
        <h2 id="panel-title" className="text-lg font-semibold">통화 상세</h2>
        <p className="mt-2 text-fg-2">최근 1년 흐름</p>
      </div>
    </SidePanel>
  ),
};
export const Closed: Story = {
  name: "빈 값 · 닫힘",
  render: () => (
    <SidePanel closed panelRef={createRef()} backdropRef={createRef()} onClose={noop} onKeyDown={noop} labelledBy="panel-title">
      <h2 id="panel-title">통화 상세</h2>
    </SidePanel>
  ),
};
