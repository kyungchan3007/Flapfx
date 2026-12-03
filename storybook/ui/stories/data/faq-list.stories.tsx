import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { FaqList } from "@hav/ui/data/faq-list";

const meta = { title: "범용/data/FaqList" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => (
    <FaqList
      items={[
        { q: "지금 환전해도 될까요?", a: "최근 1년 평균보다 낮은 편입니다.", open: false, href: "#" },
        { q: "일본 여행은 언제가 쌀까요?", a: "", open: true, answer: { verdict: "11월이 낮은 편", lines: [{ label: "지난 5년 평균", value: "92" }] } },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByText("지금 환전해도 될까요?"));
    await expect(c.getByText("최근 1년 평균보다 낮은 편입니다.")).toBeVisible();
  },
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <FaqList items={[]} />,
};
