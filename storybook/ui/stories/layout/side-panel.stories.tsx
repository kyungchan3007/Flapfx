import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef } from "react";
import { expect, waitFor } from "storybook/test";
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

// 작업 0628 — fit: layout="sheet" 일 때 높이를 고정하지 않고 내용 높이만큼만 올라옴 (구현 전에는 FAIL 이 정상: fit 이 없어 타입 · 높이가 다름)
const panel = () => document.querySelector<HTMLElement>('[data-testid="fit-panel"]')!;
const sheet = (props: { fit?: boolean }, body: number) => (
  <SidePanel panelRef={createRef()} backdropRef={createRef()} onClose={noop} onKeyDown={noop} labelledBy="fit-title" layout="sheet" sheetHeight={80} testId="fit-panel" {...props}>
    <h2 id="fit-title" className="p-4">시트</h2>
    <div data-scroll-ok className="overflow-y-auto" style={{ height: body }} />
  </SidePanel>
);
const tall = () => window.innerHeight * 0.8;

export const SheetFixed: Story = {
  name: "sheet · fit 없음 · 높이 80% 그대로",
  globals: { viewport: { value: "w390", isRotated: false } },
  render: () => sheet({}, 100),
  play: async () => {
    await waitFor(() => expect(panel()).toBeVisible());
    await expect(Math.abs(panel().getBoundingClientRect().height - tall())).toBeLessThanOrEqual(1);
  },
};
export const SheetFit: Story = {
  name: "sheet · fit · 내용이 짧으면 내용 높이만큼만",
  globals: { viewport: { value: "w390", isRotated: false } },
  render: () => sheet({ fit: true }, 100),
  play: async () => {
    await waitFor(() => expect(panel()).toBeVisible());
    const h = panel().getBoundingClientRect().height;
    await expect(h).toBeLessThan(tall() - 100);
    await expect(h).toBeGreaterThanOrEqual(100);
    await expect(Math.abs(window.innerHeight - panel().getBoundingClientRect().bottom)).toBeLessThanOrEqual(1);
  },
};
export const SheetFitOverflow: Story = {
  name: "sheet · fit · 내용이 길면 80% 에서 멈추고 스크롤",
  globals: { viewport: { value: "w390", isRotated: false } },
  render: () => (
    <SidePanel panelRef={createRef()} backdropRef={createRef()} onClose={noop} onKeyDown={noop} labelledBy="fit-title" layout="sheet" sheetHeight={80} testId="fit-panel" fit>
      <h2 id="fit-title" className="p-4">시트</h2>
      <div data-scroll-ok data-testid="fit-body" className="min-h-0 flex-1 overflow-y-auto">
        <div style={{ height: 3000 }} />
      </div>
    </SidePanel>
  ),
  play: async () => {
    await waitFor(() => expect(panel()).toBeVisible());
    await expect(Math.abs(panel().getBoundingClientRect().height - tall())).toBeLessThanOrEqual(1);
    const body = document.querySelector<HTMLElement>('[data-testid="fit-body"]')!;
    await expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
  },
};
