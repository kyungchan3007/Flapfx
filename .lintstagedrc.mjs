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
    // storybook/ 은 워크스페이스 밖 — 루트 설치의 eslint 로 그 폴더 설정을 씀 (storybook/ 을 설치하지 않아도 돎 · 작업 0455)
    const stories = files.filter((f) => relative(root, f).split(sep)[0] === "storybook");
    for (const file of files) {
      const ws = workspaceOf(file);
      if (ws) groups.set(ws, [...(groups.get(ws) ?? []), file]);
    }
    const commands = [...groups].map(([ws, list]) => `npm exec -w ${ws} -- eslint --no-warn-ignored ${list.map(quote).join(" ")}`);
    if (stories.length) commands.push(`npm exec -- eslint -c storybook/eslint.config.mjs --no-warn-ignored ${stories.map(quote).join(" ")}`);
    return commands;
  },
};
