// 스토리북 공통 Vite 설정 (작업 0455) — 부품은 경로 별칭으로 가져오고 한 벌만 쓸 패키지(dedupe)는 층의 main.ts 에 적음
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import type { InlineConfig } from "vite";

export const repo = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url));

export const sharedConfig: InlineConfig = {
  plugins: [tailwindcss()],
  resolve: {
    // packages/ui/package.json 의 exports 와 같은 순서
    alias: [
      { find: /^@hav\/ui\/tokens\.css$/, replacement: repo("packages/ui/src/tokens.css") },
      { find: /^@hav\/ui\/contrast$/, replacement: repo("packages/ui/src/lib/contrast.ts") },
      { find: /^@hav\/ui\/chart$/, replacement: repo("packages/ui/src/lib/chart.ts") },
      { find: /^@hav\/ui\/(lib|hooks)\/(.*)$/, replacement: `${repo("packages/ui/src")}/$1/$2` },
      { find: /^@hav\/ui\/(.*)$/, replacement: `${repo("packages/ui/src/components")}/$1` },
    ],
  },
  server: { fs: { allow: [repo("")] } },
};
