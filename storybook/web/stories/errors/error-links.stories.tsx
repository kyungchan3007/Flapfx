import type { Meta, StoryObj } from "@storybook/react-vite";
import { ErrorLinks } from "@/shared/errors/error-links";

const meta = { title: "운영/errors/ErrorLinks" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <ErrorLinks />,
};
