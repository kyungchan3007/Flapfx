// 범용(packages/ui) 스토리북 (작업 0455)
import type { StorybookConfig } from "@storybook/react-vite";
import { mergeConfig } from "vite";
import { sharedConfig } from "../../vite.shared.ts";

const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  stories: ["../stories/**/*.stories.tsx"],
  addons: ["@storybook/addon-a11y", "@storybook/addon-vitest"],
  // 큰 제목 글꼴 조각은 운영 사이트 파일을 그대로 씀
  staticDirs: [{ from: "../../../apps/web/public/fonts", to: "/fonts" }],
  core: { disableTelemetry: true },
  viteFinal: (base) => mergeConfig(base, sharedConfig),
};

export default config;
