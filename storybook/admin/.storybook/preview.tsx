import type { Preview } from "@storybook/react-vite";
import "../../../apps/admin/src/shared/ui/admin-colors.css";
import "../../../apps/admin/src/shared/ui/admin.css";
import "./preview.css";

document.documentElement.lang = "ko";

// 부품 검증은 폭을 바꿔 가며 돎 (scripts/storybook.mjs test) — 화면에서는 도구 막대로 바꿈
const width = import.meta.env.VITE_STORY_WIDTH;

const preview: Preview = {
  initialGlobals: width ? { viewport: { value: `w${width}`, isRotated: false } } : {},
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
