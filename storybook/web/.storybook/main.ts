// 운영(apps/web/src/shared) 스토리북 (작업 0455)
import type { StorybookConfig } from "@storybook/react-vite";
import { mergeConfig } from "vite";
import { appConfig, repo } from "../../vite.shared.ts";

// Next 의존은 가벼운 가짜로 (storybook/web/mocks) — Next 프레임워크 패키지를 설치하지 않음
const mocks = [
  { find: /^next\/link$/, replacement: repo("storybook/web/mocks/next-link.tsx") },
  { find: /^next\/navigation$/, replacement: repo("storybook/web/mocks/next-navigation.ts") },
];

const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  stories: ["../stories/**/*.stories.tsx"],
  addons: ["@storybook/addon-a11y", "@storybook/addon-vitest"],
  // 큰 제목 글꼴 조각은 운영 사이트 파일을 그대로 씀
  staticDirs: [{ from: "../../../apps/web/public/fonts", to: "/fonts" }],
  core: { disableTelemetry: true },
  viteFinal: (base) => mergeConfig(base, appConfig("web", ["react", "react-dom", "@base-ui/react", "motion", "country-flag-icons", "zod"], mocks)),
};

export default config;
