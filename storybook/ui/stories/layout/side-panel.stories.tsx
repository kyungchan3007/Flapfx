import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef } from "react";
import { SidePanel } from "@hav/ui/layout/side-panel";

const meta = { title: "범용/layout/SidePanel" } satisfies Meta;
export default meta;

type Story = StoryObj;

const noop = () => {};

export const Default: Story = {
  name: "기본",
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

// 폭에 따라 배치가 달라지는 곳은 경계 폭 스토리를 따로 둠 — 실행기가 폭을 돌지 않음 (작업 0513)
export const Default768: Story = { ...Default, name: "기본 · 768", globals: { viewport: { value: "w768", isRotated: false } } };
