import type { Meta, StoryObj } from "@storybook/react-vite";
import * as icons from "../../../../apps/admin/src/shared/ui/icons/icons";

const meta = { title: "어드민/icons/Icons" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => (
    <ul className="flex flex-wrap gap-4">
      {Object.entries(icons).map(([name, Icon]) => (
        <li key={name} className="flex items-center gap-2">
          <span className="inline-block size-4">
            <Icon />
          </span>
          {name}
        </li>
      ))}
    </ul>
  ),
};
