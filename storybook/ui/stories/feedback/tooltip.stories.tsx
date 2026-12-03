import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "@hav/ui/form/button";
import { Tooltip } from "@hav/ui/feedback/tooltip";

const meta = { title: "범용/feedback/Tooltip" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => (
    <Tooltip content="최근 1년 평균과 비교한 값">
      <Button variant="secondary">설명 보기</Button>
    </Tooltip>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("button", { name: "설명 보기" })).toHaveFocus();
    await expect(await within(document.body).findByText("최근 1년 평균과 비교한 값")).toBeInTheDocument();
  },
};
