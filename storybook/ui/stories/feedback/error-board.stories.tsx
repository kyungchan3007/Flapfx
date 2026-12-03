import type { Meta, StoryObj } from "@storybook/react-vite";
import { ErrorBoard } from "@hav/ui/feedback/error-board";

const meta = { title: "범용/feedback/ErrorBoard" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const NotFound: Story = {
  name: "오류",
  render: () => <ErrorBoard chars={["4", "0", "4"]} />,
};
