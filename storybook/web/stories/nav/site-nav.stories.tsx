import type { Meta, StoryObj } from "@storybook/react-vite";
import { SiteNav } from "@/shared/nav/site-nav";
import { at } from "../_play/viewport";

const meta = { title: "운영/nav/SiteNav" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <SiteNav page="currencies" />,
};

// 폭에 따라 배치가 달라지는 곳은 경계 폭 스토리를 따로 둠 — 실행기가 폭을 돌지 않음 (작업 0513)
export const Default1280: Story = { ...Default, name: "기본 · 1280", globals: at(1280) };
