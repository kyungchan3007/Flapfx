// 커밋 전 ESLint (작업 0451) — 파일이 속한 워크스페이스 폴더에서 돌려 그 패키지의 eslint.config 를 씀 · 설정이 있는 apps · packages 만
import { existsSync } from "node:fs";
import { join, relative, sep } from "node:path";

const root = import.meta.dirname;

function workspaceOf(file) {
  const [group, name] = relative(root, file).split(sep);
  const dir = `${group}/${name}`;
  return (group === "apps" || group === "packages") && existsSync(join(root, dir, "eslint.config.mjs")) ? dir : null;
}

const quote = (f) => `"${f.replace(/(["\\$`])/g, "\\$1")}"`;

export default {
  "*.{ts,tsx}": (files) => {
    const groups = new Map();
    for (const file of files) {
      const ws = workspaceOf(file);
      if (ws) groups.set(ws, [...(groups.get(ws) ?? []), file]);
    }
    return [...groups].map(([ws, list]) => `npm exec -w ${ws} -- eslint --no-warn-ignored ${list.map(quote).join(" ")}`);
  },
};
