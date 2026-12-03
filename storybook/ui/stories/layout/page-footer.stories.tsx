import type { Meta, StoryObj } from "@storybook/react-vite";
import { PageFooter } from "@hav/ui/layout/page-footer";

const meta = { title: "범용/layout/PageFooter" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <PageFooter>자료 출처: 한국수출입은행 · <a href="#">이용 안내</a></PageFooter>,
};
