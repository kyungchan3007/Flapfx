// 본문 바로가기 (작업 0510) — 평소엔 숨김 · 첫 Tab 에서 보임 · 화면마다의 확인은 shell/page-checks
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { SkipLink } from "@/features/skip-link/skip-link";

const meta = { title: "운영/nav/SkipLink", component: SkipLink } satisfies Meta<typeof SkipLink>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "평소 숨김 · Tab 에서 보임",
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "본문 바로가기" });
    await expect(link).toHaveAttribute("href", "#main");
    await expect(link.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expect(link.getBoundingClientRect().width).toBeGreaterThan(40);
  },
};
