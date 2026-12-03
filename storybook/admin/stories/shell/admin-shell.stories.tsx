import type { Meta, StoryObj } from "@storybook/react-vite";
import { type AdminNavPage, AdminShell } from "../../../../apps/admin/src/shared/ui/shell/admin-shell";

const meta = { title: "어드민/shell/AdminShell" } satisfies Meta;
export default meta;

type Story = StoryObj;

const pages: AdminNavPage[] = [
  { id: "log", href: "#log", label: "작업실", short: "작업실", key: "1", icon: "log" },
  { id: "geo", href: "#geo", label: "GEO", short: "GEO", key: "2", icon: "geo" },
];
const site = { href: "#site", label: "flapfx.com" };

export const Default: Story = {
  name: "기본",
  render: () => (
    <AdminShell brand="flapfx" pages={pages} page="log" site={site}>
      <h1>작업실</h1>
    </AdminShell>
  ),
  parameters: { layout: "fullscreen" },
};
