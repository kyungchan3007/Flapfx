// 코딩 규칙 조각 (작업 0452) — apps/web · apps/admin · 공용 설정(eslint.mjs)이 함께 씀 · 규칙 원문: docs/architecture.md "코딩 규칙"
const HOOKS = "/^(useState|useEffect|useLayoutEffect|useReducer|useMemo|useCallback|useRef|useSyncExternalStore|useTransition|useDeferredValue)$/";
const message = "tsx 에는 로직을 두지 않습니다 · 커스텀 훅(use-*.ts)으로 옮기세요";

// 쓰는 곳 없는 보관 부품 — "부품 파일은 그대로 둔다"는 예전 결정 (packages/ui/src/role-boundary.test.ts 6 · 13행과 같은 목록)
const KEPT = ["**/src/three/**", "**/src/components/motion/lazy-near.tsx"];

export const noLogicInTsx = {
  files: ["**/*.tsx"],
  ignores: ["**/*.test.tsx", "**/*.stories.tsx", ...KEPT],
  rules: {
    "no-restricted-syntax": [
      "error",
      { selector: `CallExpression[callee.name=${HOOKS}]`, message },
      { selector: `CallExpression[callee.object.name='React'][callee.property.name=${HOOKS}]`, message },
      { selector: "CallExpression[callee.name='fetch']", message },
      { selector: "CallExpression[callee.object.name=/^(window|globalThis)$/][callee.property.name='fetch']", message },
    ],
  },
};
