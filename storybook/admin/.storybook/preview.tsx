import type { Preview } from "@storybook/react-vite";
import "../../../apps/admin/src/shared/ui/admin-colors.css";
import "../../../apps/admin/src/shared/ui/admin.css";
import "./preview.css";

document.documentElement.lang = "ko";

const preview: Preview = {
  // 어드민 모양 규칙은 .adm 아래에만 걸림
  decorators: [
    (Story) => (
      <div className="adm">
        <Story />
      </div>
    ),
  ],
  parameters: {
    layout: "padded",
    // 접근성 위반은 테스트 실패
    a11y: { test: "error" },
    viewport: {
      options: Object.fromEntries([375, 1280].map((w) => [`w${w}`, { name: `${w}px`, styles: { width: `${w}px`, height: "800px" } }])),
    },
  },
};

export default preview;
