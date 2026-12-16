# PRD: 무엇을 · 왜

> 이슈 #817 (상위 #814) 세 묶음 중 1 · `docs/architecture.md` "CSS 세 층"의 1층(공통 기준값)

## 문제 · 목표
- 같은 휴대폰 · 태블릿 경계를 파일마다 639 · 639.98 · 640 · 899 · 900 · 901px 로 따로 적음
  - 기능 폴더 CSS 13개 · 계산기 결과 tsx 하나
  - 한 경계를 고치려면 파일을 하나씩 찾아야 하고, 1px 차이로 경계 폭에서 화면끼리 어긋남
- 움직임 줄이기 질의 `(prefers-reduced-motion: reduce)` 를 TS 파일 열 곳 넘게 따로 적음
  - tsx 두 곳은 같은 조건을 Tailwind 임의 조건 `[@media(prefers-reduced-motion:no-preference)]` 로 적음
- 목표: 화면 폭 기준은 이름 붙은 둘(휴대폰 < 640 · 태블릿 < 900, 그 위는 데스크톱)을 `packages/ui` 토큰 한 곳에서, 움직임 줄이기는 `packages/ui` 함수 하나와 Tailwind 기본 조건으로
- 화면 모양 · 동작 · 문구 · 접근성은 그대로 (리팩터링)

## 범위 밖
- 경계가 다른 폭 조건(359 · 391 · 700 · 760 · 820 · 1199px 등): 부품 하나에 맞춘 값이라 그대로
- CSS 파일의 `@media (prefers-reduced-motion: reduce)` 묶음: 표준 질의 그대로 두고 기능 폴더에 남김
- `globals.css` 의 `scripting: enabled` + `no-preference` 조건: 서버 그림 첫 모양용이라 그대로
- 반복 className(묶음 2) · 큰 화면 CSS 직접 값(묶음 3) · 300자 넘는 줄 나누기는 이 묶음에서 건드린 줄만

## 애매한 곳
- 정확히 640px · 900px 폭: `max-width: 640px` · `max-width: 900px` · `min-width: 901px` 로 적은 곳(항공권 달력 · 어드민 방문 표)은 그 한 폭에서만 태블릿 · 데스크톱 쪽 모양으로 바뀜 (가정: 작업서의 "휴대폰 < 640 · 태블릿 < 900" 기준을 따름 · PR 본문에 적음)
- 새 토큰 이름: 휴대폰은 Tailwind 기본 `sm`(40rem)을 그대로, 태블릿은 `--breakpoint-tablet: 56.25rem` 새로 (가정)
- 버전: `@hav/ui` 에 토큰 · 내보내기 함수를 더하므로 minor · `@hav/web` 은 겉모습 그대로라 patch (작업서: minor 허용)

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate)
- [ ] 앱 · 패키지 CSS 의 `@media` 에 639 · 639.98 · 640 · 899 · 900 · 901px 숫자 경계가 남지 않음 (이름 붙은 기준만)
- [ ] tsx 의 `min-[640px]:` 같은 임의 경계가 `sm:` 으로
- [ ] `packages/ui/src/lib/motion/reduced-motion.ts` 밖의 TS 에 `prefers-reduced-motion` 질의 문자열이 남지 않음 · tsx 임의 조건은 `motion-safe:`
- [ ] 빌드한 CSS 에서 경계가 `40rem` · `56.25rem` 으로 나옴
- [ ] 기존 스토리북 · e2e 가 그대로 통과 (화면 모양 그대로)
- [ ] 변경 기록: `@hav/ui` minor · `@hav/web` patch · PR "## 버전 등급" 칸
