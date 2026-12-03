# 요청 원문 (0452 · 코딩 규칙 자동 검사)

> 출처: claude-desktop 작업서 그대로 (큐 qitem-20261203120411-8bdc47f993567a5c · .tmp/coding-rules/task.md · 12-03 12:04)

## 작업서 (작업 0452): 코딩 규칙 자동 검사 · tsx 로직 · hooks 평평하게 · barrel · 색 토큰

## 요청 원문
- "허스키에 그거도 넣을수 있나" · "코딩 규칙"
- "좋아 그리고 이제 적용하게 되면 이게 경고를 준다고 햇잖아 공통으로 뺼지 안뺼지는 그거 다 이슈에 남겨줘야 하거든 … 그래서 작업은 하지말고 순서를 좀 정해서 지금 하나 하고 메인으로 머지할거거든"
- "② 코딩 규칙 작업서 써서 넘겨"

## 순서
- ① husky 끝(#569 develop) → **② 이 작업** → ③ 중복 코드 경고 → 이슈 댓글 → ④ 스토리북(#550)
- "공통으로 뺄지" 중복 코드 경고 · 이슈 기록은 ③ (이번 범위 아님)
- main 반영 없음 · develop 머지까지

## 루프
- Full 권장(ESLint 설정 · 하네스 · 보호 파일 · 팀 규칙) · 최종은 lead
- 보호 파일 바뀜 예상: `.agents/scripts/**` · `.agents/protected.txt` · `packages/config/**` → PR 올리면 claude-desktop 에 알림(사용자 harness-approved)
- PR 라벨 `enhancement`

## 배경 (사용자 코드 구조 기준 · 메모리 code-structure-rules · github.com/kyungchan3007/frontend-architecture)
- tsx 에는 비즈니스 로직을 넣지 않음 · 상태 · 효과는 커스텀 훅 · 계산은 lib 순수 함수
- `hooks/` 밑에 use-*.ts 를 평평하게 늘어놓지 않음 · 도메인 폴더로
- 패키지는 barrel 대신 package.json exports
- 색은 토큰만 · 값으로 쓰는 예외는 일러스트 그림 색뿐(12-03 0436 sea.css 에서 `#f7c548` · 종이 바탕이 값으로 들어갔는데 지금 `no-raw-color.test.ts` 는 정해 둔 몇 색만 봐서 못 잡음)
- 지금 측정(claude-desktop · origin/develop): tsx 에서 React 훅 직접 호출 0 파일 · hooks 바로 아래 use-* 0 · 색 값 쓰는 화면 파일 10 (예외 포함) · index.ts 는 worker 진입점 3개뿐

## 할 일
### 1. tsx 로직 금지 (ESLint · 모든 앱 · 패키지 `*.tsx`)
- `*.tsx` 에서 직접 호출 금지: `useState` · `useEffect` · `useLayoutEffect` · `useReducer` · `useMemo` · `useCallback` · `useRef` · `useSyncExternalStore` · `useTransition` · `useDeferredValue` · `fetch` (`React.useX` 형태 포함)
- 커스텀 훅(`use-*.ts`) 호출은 허용 · 테스트 · stories 파일은 예외
- `no-restricted-syntax` 또는 작은 사용자 규칙 · 메시지는 한국어("tsx 에는 로직을 두지 않습니다 · 커스텀 훅(use-*.ts)으로 옮기세요")
- 설정 위치: `packages/config/eslint.mjs`(공용) · `apps/web/eslint.config.mjs` · `apps/admin/eslint.config.mjs` (모두 같은 규칙이 걸리게 공용 조각으로)

### 2. hooks 평평하게 금지 (경로 검사)
- `**/hooks/use-*.ts(x)` 처럼 `hooks` 폴더 바로 아래 훅 파일 금지 → `hooks/<도메인>/use-*.ts`
- ① 의 커밋 전 검사 스크립트(`precommit-scan.mjs` 계열)와 CI 하네스 검사 둘 다

### 3. barrel 금지
- `index.ts(x)` 가 다시 내보내기(`export * from` · `export { … } from`)만 하면 금지
- 예외: 앱 진입점(`apps/*/worker/index.ts` · `apps/api/src/index.ts`) 목록
- ESLint 또는 경로 검사 (lead 판단)

### 4. 색 토큰 검사 넓히기
- `no-raw-color.test.ts` 를 "정해 둔 색"에서 "화면 코드의 모든 hex · rgb(a) · hsl" 로
- 대상: `apps/web/src` · `apps/admin/src` · `packages/ui/src` 의 `*.{ts,tsx,css}` (테스트 제외)
- 예외: `tokens.css` · 지금 EXCEPT 목록(이유 필수) · 일러스트 그림 색(파일 또는 선택자 단위 목록 · 이유 필수 · 예: `dec-sea/sea.css` 의 `.sc-art` 그림)
- 커밋 전에도 바뀐 파일만 같은 검사(빠르게)

### 5. 지금 있는 위반 처리
- 측정상 1 · 2 · 3 은 0건 → 바로 막음
- 4 는 10 파일 → 하나씩 보고 토큰으로 바꾸거나 예외 목록(이유)으로 · "기존 위반 목록(baseline)"은 만들지 않는 게 목표 · 남기게 되면 목록 파일을 보호 파일에 넣어 에이전트가 늘리지 못하게

### 6. ① 의 남은 틈
- Claude Code 훅(PreToolUse Bash)에서 `git config core.hooksPath` 바꾸기 막기 (lead 가 #569 에 남긴 틈)

### 7. 팀 규칙
- `.agents/orchestration/team.md` · `rigs/hav/rig.template.yaml` 에 "코딩 규칙은 lint · 커밋 전 검사가 막음" 한 줄 · 규칙 원문 출처(메모리 아님 · `docs/architecture.md` 에 코딩 규칙 절을 두고 거기서 가리킴)

## 확인 (test)
- 규칙마다 막히는 예(가짜 파일)와 통과하는 예 단위 테스트
- `npm run lint` 전체 통과 · 색 검사 통과
- 커밋 전 검사 시간(① 기준 0.2~1.3초)에서 크게 늘지 않음 · 기록
- gate 통과

## 반영
- develop PR "작업 NNNN: 코딩 규칙 자동 검사" · 라벨 enhancement · 본문 맨 앞 "배경" 짧은 서사(MVP 때 규칙을 사람 · 에이전트 기억에 맡겨 0436 색 값 같은 일이 생김 · 이제 lint · 훅으로) · 그 아래 명사형 불릿 · 서명 줄 금지
- 보호 파일이라 PR 올리면 claude-desktop 에 알림 → 사용자 harness-approved → gate 통과 → claude-desktop 이 develop 머지
- main 반영 없음


## 추가 (12-03 12:07 · claude-desktop)
- 품질 장치 묶음 이슈 #570 · ② PR 본문에 "Refs #570" · 끝나면 #570 체크 갱신 · ③ 중복 코드 기록 이슈는 ③ 때 따로 만들고 #570 에 링크

## 추가 (12-03 12:28 · claude-desktop 경유 사용자 지적 · 그대로)
- "#571 머지 보류 · barrel 규칙 고쳐 주세요(사용자 지적 · 기준 저장소 frontend-architecture #61 · 0042 결론). barrel 은 무조건 금지가 아님: 배포 결과물 차이는 거의 없고(10~35B), 문제는 불러올 때 실행되는 부수 효과 모듈(차트 등록 등)인데 package.json sideEffects 지정으로 해결됨 · 현업도 종류별 · 앱 공통 · 메뉴별 index.ts 사용. 고칠 것: 1) '다시 내보내기만 하는 index 금지' 규칙 빼기 2) 대신 index 로 모아 내보내는 패키지는 package.json 에 sideEffects 가 있는지 검사(없으면 막음) 3) 작업서 · sdd · docs/architecture.md 코딩 규칙 절 문구도 같이."

## 추가 (12-03 12:32 · claude-desktop 경유 · 사용자 승인 기준 · 그대로)
- "#571 barrel 기준 확정(사용자 승인) · 근거와 기준은 #570 댓글 그대로 따르면 됩니다. 검사: 1) 앱 안 barrel 막기(앱 진입점 예외) 2) 패키지 루트 export * 막기 3) 묶음 index 조건 막기: 이름 적은 다시 내보내기만 · index 안 직접 코드 없음 · 그 패키지 package.json sideEffects 있음 · index 가 index 다시 내보내기 없음 4) 부수 효과 모듈 목록 대조는 경고만 5) packages/ui · packages/shared package.json 에 sideEffects 지정(CSS 등 실제 부수 효과 파일은 목록으로) 6) docs/architecture.md 코딩 규칙 절 · sdd 문구 같이. 고친 커밋 gate 결과 알려 주세요. 머지는 그 뒤."

### #570 댓글 원문 (barrel 기준)

## barrel(index.ts) 기준 다시 잡음 (② 코딩 규칙 · #571)

### 배경
- ② 작업서에 "barrel 금지"로 들어감 · 기준 저장소(frontend-architecture #61) 결론을 "barrel 대신 exports"로 잘못 줄인 것이 원인
- #61 측정: 배포 결과물 차이는 10~35바이트로 거의 없음 · 개발 서버 요청은 앱마다 11~14개 늘어남 · 부수 효과 모듈(차트 등록)은 25.8KB 늘었다가 `sideEffects` 지정으로 해결
- 현업 사례를 더 확인하고 기준을 다시 정함

### 번들러가 barrel 을 건너뛰는 조건
- index 와 안의 모듈이 부수 효과 없음(`sideEffects: false`)
- `export *` 가 아니라 이름을 적어 다시 내보냄
- index 안에 직접 쓴 코드 없음
- 하나라도 빠지면 안의 모듈을 모두 읽고, 경우에 따라 결과물에도 넣음 · 결과물에서 빠져도 개발 서버 · 타입 검사 · 테스트 · 빌드의 처리 비용은 남음

### 현업 사례
- Vercel(Next.js): barrel 이 큰 라이브러리 때문에 `optimizePackageImports` 도입 · 콜드 부트 40% · 빌드 28% 단축 · Next.js 16.4.6 문서에도 있음
- Atlassian(Jira 프런트엔드): 앱 코드의 barrel 제거로 빌드 75% 단축 · 타입 검사 · 테스트도 빨라짐 · 새 barrel 막기 → 직접 경로로 바꾸기 → 지우기 순서
- Rspack: 부수 효과 없는 barrel 의 안 쓰는 모듈을 빌드하지 않는 lazy barrel 기본

### 정한 기준
- 앱 안 코드: barrel 쓰지 않음 · 직접 경로
- 공용 패키지: 루트 index 하나로 모으지 않음 · `exports` 로 종류별 경로(`@hav/ui/text/text-link`)
- 묶음이 꼭 필요하면(종류별 · 메뉴별) 조건
  - 이름을 적어 다시 내보내기 · `export *` 금지
  - index 안에 직접 쓴 코드 없음
  - 그 패키지 `package.json` 에 `sideEffects` 지정
  - index 가 index 를 다시 내보내지 않음
  - 3D · 차트 같은 무거운 모듈 · 부수 효과 모듈은 빼기
- `packages/ui` · `packages/shared` 에 `sideEffects` 미리 지정 (지금 지정 없음)

### 자동 검사 (#571 에 반영)
- 앱 안 barrel 막기 (앱 진입점 예외)
- 패키지 루트 `export *` 막기
- 묶음 조건(이름 내보내기 · 직접 코드 없음 · `sideEffects` · 중첩 없음) 막기
- 부수 효과 모듈은 목록 대조 경고만

### 출처
- https://github.com/kyungchan3007/frontend-architecture/issues/61
- https://vercel.com/blog/how-we-optimized-package-imports-in-next-js
- https://nextjs.org/docs/app/api-reference/config/next-config-js/optimizePackageImports
- https://www.atlassian.com/blog/how-we-build/faster-builds-when-removing-barrel-files
- https://gist.github.com/timneutkens/63f95e096a7a060627ca53056720022e
- https://webpack.js.org/guides/tree-shaking/
- https://rspack.rs/guide/advanced/lazy-barrel
