// 스토리북 공통 Vite 설정 (작업 0455) — 부품은 경로 별칭으로 가져오고 한 벌만 쓸 패키지(dedupe)는 층의 main.ts 에 적음
import tailwindcss from "@tailwindcss/vite";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { InlineConfig } from "vite";

export const repo = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url));

// @hav/shared/<이름> → packages/shared 의 exports 그대로
const hav: Record<string, string> = JSON.parse(readFileSync(repo("packages/shared/package.json"), "utf8")).exports;
const sharedAlias = Object.entries(hav).map(([key, file]) => ({ find: new RegExp(`^@hav/shared/${key.slice(2)}$`), replacement: repo(`packages/shared/${file.slice(2)}`) }));

export const sharedConfig: InlineConfig = {
  plugins: [tailwindcss()],
  resolve: {
    // packages/ui/package.json 의 exports 와 같은 순서
    alias: [
      ...sharedAlias,
      { find: /^@hav\/ui\/tokens\.css$/, replacement: repo("packages/ui/src/tokens.css") },
      { find: /^@hav\/ui\/styles\/(.*)$/, replacement: `${repo("packages/ui/src/styles")}/$1` },
      { find: /^@hav\/ui\/contrast$/, replacement: repo("packages/ui/src/lib/contrast.ts") },
      { find: /^@hav\/ui\/chart$/, replacement: repo("packages/ui/src/lib/chart.ts") },
      { find: /^@hav\/ui\/(lib|hooks)\/(.*)$/, replacement: `${repo("packages/ui/src")}/$1/$2` },
      { find: /^@hav\/ui\/(.*)$/, replacement: `${repo("packages/ui/src/components")}/$1` },
    ],
  },
  server: { fs: { allow: [repo("")] } },
};

/** 앱 층 설정 — "@/" 는 그 앱의 src · extra 는 앞에 두는 별칭(가짜 모듈 등) */
export function appConfig(app: "web" | "admin", dedupe: string[], extra: { find: RegExp; replacement: string }[] = []): InlineConfig {
  const alias = sharedConfig.resolve!.alias as { find: RegExp; replacement: string }[];
  return { ...sharedConfig, resolve: { alias: [...extra, { find: /^@\//, replacement: `${repo(`apps/${app}/src`)}/` }, ...alias], dedupe } };
}
