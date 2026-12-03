import type { Meta, StoryObj } from "@storybook/react-vite";
import { PermaLink } from "../../../../apps/admin/src/shared/ui/panel/perma-link";

const meta = { title: "어드민/panel/PermaLink" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <PermaLink id="visits" title="방문" />,
};
