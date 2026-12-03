import type { Preview } from "@storybook/react-vite";
import "./preview.css";

document.documentElement.lang = "ko";

const preview: Preview = {
  parameters: {
    layout: "padded",
    // 접근성 위반은 테스트 실패
    a11y: { test: "error" },
    viewport: {
      options: Object.fromEntries([320, 375, 768, 1280].map((w) => [`w${w}`, { name: `${w}px`, styles: { width: `${w}px`, height: "800px" } }])),
    },
  },
};

export default preview;
