// 스토리 렌더 · play · 접근성 검사 (작업 0455) — addon-vitest · 크롬 하나
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const layer = (name: string) => ({
  extends: true as const,
  plugins: [storybookTest({ configDir: fileURLToPath(new URL(`./${name}/.storybook`, import.meta.url)) })],
  test: {
    name,
    // 글꼴 힌팅 끔 — 리눅스(CI) 크롬은 힌팅으로 글자 폭이 달라져 맥에서 한 줄인 문장이 꺾임 (작업 0514)
    browser: { enabled: true, headless: true, provider: playwright({ launchOptions: { args: ["--font-render-hinting=none"] }, contextOptions: { reducedMotion: "reduce" as const } }), instances: [{ browser: "chromium" as const }] },
  },
});

export default defineConfig({ test: { projects: [layer("ui"), layer("web"), layer("admin")] } });
