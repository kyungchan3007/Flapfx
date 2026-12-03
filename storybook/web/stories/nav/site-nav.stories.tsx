import type { Meta, StoryObj } from "@storybook/react-vite";
import { SiteNav } from "@/shared/nav/site-nav";

const meta = { title: "운영/nav/SiteNav" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <SiteNav page="currencies" />,
};
