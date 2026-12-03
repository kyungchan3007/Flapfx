// e2e 불필요(조용한) 경로 — 한 곳에서 가져다 씀 (작업 0428): e2e-needed.mjs(예전 방식 판정) · lockfile-impact.mjs(내용 판정)
//   .agents/ · docs/ · apps/api/data/ · rigs/ · .claude/(훅 · 에이전트 설정) · storybook/(부품 검증이 따로 · 작업 0455) · 맨 앞이 .tmp 인 경로(.tmp/ 폴더 · .tmp-*.json 같은 임시 파일) · *.md(어느 폴더든)
//   .github/ 는 여기 없음 — 워크플로는 lockfile-impact 쪽만 불필요로 봄(e2e-needed 는 판정을 못 할 때의 보수적 대비 · 작업 0425)
//   폴더 이름은 "폴더 경계(/)"까지 맞아야 함(.agentsx/ · .claudex/ 는 그 밖) · 경로 맨 앞만(apps/web/.claude/ · apps/web/.tmp/ 는 그 밖)
//   apps/*/e2e-responsive/ · apps/*/playwright.responsive.config.ts 는 운영 사이트 대상 점검 전용(작업 0430 · 0431)
//   .tmp 는 이름이 .tmp 로 시작하면 모두(.tmpl 도) — 작업서 그대로 (애매하면 좁게 하려면 여기만 고침)
export const QUIET_PREFIXES = [".agents/", "docs/", "apps/api/data/", "rigs/", ".claude/", "storybook/"];
const TEMP_START = ".tmp";
// apps/<앱 이름>/e2e-responsive/ — 운영 사이트 대상 점검 전용 폴더라 gate e2e 가 돌리지 않음 (작업 0430 · 폴더 경계까지)
const RESPONSIVE_DIR = /^apps\/[^/]+\/e2e-responsive\//;
// apps/<앱 이름>/playwright.responsive.config.ts — 같은 점검의 설정 파일이라 같은 이유로 불필요 (작업 0431 · 정확한 파일 이름)
const RESPONSIVE_CONFIG = /^apps\/[^/]+\/playwright\.responsive\.config\.ts$/;

/** @param {string[]} extra 이 쪽에서만 더 조용하게 볼 폴더(예: lockfile-impact 의 ".github/") */
export function isQuietPath(file, extra = []) {
  return file.endsWith(".md") || file.startsWith(TEMP_START) || RESPONSIVE_DIR.test(file) || RESPONSIVE_CONFIG.test(file) || [...QUIET_PREFIXES, ...extra].some((p) => file.startsWith(p));
}
