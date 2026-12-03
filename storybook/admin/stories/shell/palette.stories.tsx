import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef } from "react";
import { Palette } from "../../../../apps/admin/src/shared/ui/shell/palette";

const meta = { title: "어드민/shell/Palette" } satisfies Meta;
export default meta;

type Story = StoryObj;

const noop = () => {};
const item = (label: string, hint: string) => ({ it: { group: "화면", label, hint, run: noop }, m: { hits: [], score: 1 } });
const base = { open: true, q: "", cur: 0, input: createRef<HTMLInputElement>(), show: noop, hide: noop, choose: noop, type: noop, onInputKey: noop, setSel: noop };

export const Default: Story = {
  name: "기본",
  render: () => <Palette p={{ ...base, found: [item("작업실", "1"), item("GEO", "2")] }} />,
};
export const Empty: Story = {
  name: "빈 값 · 찾은 것 없음",
  render: () => <Palette p={{ ...base, q: "없는 것", found: [] }} />,
};
