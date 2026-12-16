# Trace — 과정 기록

> 판단과 이유를 작업하면서 남긴다. 나중에 재구성하지 않는다

| 순서 | 단계 | 한 일 | 판단 · 이유 |
| --- | --- | --- | --- |
| 1 | 조사 | CSS `@media` 폭 · tsx 임의 경계 · 움직임 줄이기 쓰는 곳 셈 | 640 · 900 경계를 뜻하는 숫자만 바꿈 · 359 · 700 · 760 등 부품 하나에 맞춘 값은 "억지로 토큰을 만들지 않음" 규칙대로 그대로 |
| 2 | 문법 | Tailwind 문서 확인 (따로 처리되는 CSS 는 `@reference` 필요 · `@variant` · `max-*` 조건) | 기능 CSS 는 tsx 가 따로 불러오므로 `@reference` 뒤 이름 붙은 조건 · 최종 문법은 builder 가 빌드로 확인 |
| 3 | 움직임 | TS 열 곳 넘게 같은 질의 문자열 | `packages/ui` 함수 하나로 · CSS 의 표준 `@media` 묶음은 그대로 (이미 한 질의) |
| 4 | 루프 | 바꿀 파일 30개 넘음 | Full Loop (trace 씀) |

| 5 | 구현 | 문법 실험(postcss) → 13개 CSS 를 `@reference` + `@variant` 로 · 복합 900~1199 는 `@variant tablet` 안에 `@media (max-width: 1199px)` 중첩 · TS 열 곳은 `prefersReducedMotion()` · tsx 는 `motion-safe:` · `sm:` | `@variant` 는 빌드에서 `width >= 40rem` 범위 문법으로 나옴 · 중첩도 통과 |

## 허점
-
