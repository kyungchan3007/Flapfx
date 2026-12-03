// 어드민(apps/admin/src/shared/ui) 스토리북 (작업 0455)
import type { StorybookConfig } from "@storybook/react-vite";
import { mergeConfig } from "vite";
import { appConfig } from "../../vite.shared.ts";

const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  stories: ["../stories/**/*.stories.tsx"],
  addons: ["@storybook/addon-a11y", "@storybook/addon-vitest"],
  core: { disableTelemetry: true },
  viteFinal: (base) => mergeConfig(base, appConfig("admin", ["react", "react-dom", "motion"])),
};

export default config;
