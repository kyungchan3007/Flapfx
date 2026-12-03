# 요청 원문 (0455 · 스토리북 도입)

> 출처: claude-desktop 작업서 그대로 (큐 qitem-20261203141815-49884df46929caf4 · .tmp/storybook/task.md · 12-03 14:18) · 원본 설계 #550 본문 · 댓글

## 작업서 (작업 0455 · PR 4개): ④ 스토리북 도입 (#550 설계)

## 요청 원문
- (12-02 설계 · #550) 스토리북 도입: 브랜치 전략 · 부품 검증 설계
- "오케이 스토리북은 어떻게 서계를 잡고 가는지 알고 있어?? 기억해?"
- "일단 이거 2개를 먼저 정해야하는거네??" · "추천대로 가고 부품 정리 작업서 써서 넘겨" (husky 범위 · 안 쓰는 부품 정리 → #574 머지됨)
- "그럼 지금 cI가 변경된 파일 기준으로만 검사하고 있잖아 스토리북도 그렇게 한다고 설계되어 있는거로 알고 있거든"
- "해 · 넘겨"

## 원본 설계 (반드시 먼저 읽기)
- 이슈 #550 본문 + 댓글 두 개(폭별 검사 결정 · 12-03 husky 범위 · 부품 정리 결정)
- 이 작업서는 #550 을 PR 단위로 나눈 것 · #550 과 다르게 해야 하면 claude-desktop 에 먼저 알림

## 순서 · 범위
- #570 ④ · main 반영 없음(설계상 main 에는 `storybook/` 자체를 올리지 않음) · develop 머지까지
- PR 은 하나씩 차례로 (각 PR gate 통과 → claude-desktop 이 develop 머지 → 다음)

## 루프
- Full (새 도구 · 새 폴더 · gate 단계 추가 · 보호 파일) · lead 판단
- 보호 파일: `.agents/scripts/**` · `.agents/checks.sh` · `.github/workflows/**` · `.agents/protected.txt` 등 → PR 마다 올리면 claude-desktop 에 알림(사용자 harness-approved)
- 라벨 `enhancement` · Refs #570 #550 · 본문 맨 앞 짧은 서사(MVP 때 부품을 화면에 붙여 놓고서야 확인 · 부품 단위로 상태별 확인할 수단이 없었음 · 이제 스토리북)

## PR 1: 설치 + 범용(ui) 스토리북 + 첫 스토리
- 저장소 루트 `storybook/` (npm 워크스페이스 밖) · `storybook/package.json` · `storybook/package-lock.json` 설치 한 벌 · **루트 lockfile 바뀌지 않음** (확인 필수)
- `storybook/ui/.storybook` 설정 · 테마 `packages/ui/src/tokens.css` · 글꼴 사이트와 같게
- 부품은 경로 별칭으로 가져옴 · React 한 벌만(Vite `resolve.dedupe`)
- 첫 범위: `packages/ui/src/components/` 부품 31개 · 상태 기본 · 빈 값 · 오류(해당하는 것만)
- 애드온: `@storybook/addon-a11y` · `@storybook/addon-vitest` (지금 단위 테스트와 같은 vitest) · 유료 서비스(Chromatic 등) 쓰지 않음
- 명령: 루트 `npm run storybook:ui` (설치 안 돼 있으면 안내 한 줄)
- 코딩 규칙(#571)과 맞추기: `*.stories.tsx` 는 tsx 로직 금지 예외인지 · 색 토큰 검사는 스토리에도 적용(스토리에서 색 값 직접 쓰지 않음) · 실제로 걸리는지 확인
- husky: 커밋 전 검사는 `storybook/**` 에도 적용 · 푸시 전 검사에서는 `storybook/` 제외 (#550 12-03 댓글)
- `.gitignore` 에 storybook 빌드 결과물

## PR 2: 운영(web) · 어드민(admin) 스토리북
- `storybook/web` · 범위 `apps/web/src/shared/**` 부품 15개 · 테마 운영 전역 스타일 · Pretendard
  - `next/link` 등 Next 의존 부품(`errors/error-links.tsx` · `ticker/rate-ticker.tsx`) 처리 방식 lead 결정(가짜 · Next 용 프레임워크 패키지) · 기록
  - `seo/*` (json-ld · analytics-script)처럼 화면이 없는 것은 스토리 대상에서 빼고 이유 기록
- `storybook/admin` · 범위 `apps/admin/src/shared/ui/**` 부품 7개 · 테마 `.adm` 틀 · `admin.css`(`--a-*`) · IBM Plex
- 명령 `storybook:web` · `storybook:admin`
- `features/*` 부품은 이번 범위 아님

## PR 3: gate 부품 검증 단계 (바뀐 파일 기준)
- develop PR 에서 바뀐 층의 스토리북만 (#550 표)
  - `packages/ui` · `tokens.css` → ui · 폭 320 · 375 · 768 · 1280
  - `apps/web/src/shared` → web · 같은 폭
  - `apps/admin/src/shared/ui` → admin · 375 · 1280
  - `storybook/` 공통 설정 → 셋 다
  - 해당 없으면 부품 검증 없음
- 검사: 스토리 렌더 · 동작 테스트(play) · 접근성(a11y 위반 0) · 폭별 · 크롬 하나 · 머지 막음
- 시간 실측해 #550 에 기록(예상 3~5분)
- e2e 불필요 목록(`quiet-paths.mjs` 등)에 `storybook/` 추가
- main PR 에는 `storybook/` 이 없어 자연히 건너뜀

## PR 4: 문서 · 반영 절차
- main 반영 절차(team.md · verdict.md 등)에 "`storybook/` 제외" 한 줄 (`.agents/specs` 와 같은 방식)
- `docs/architecture.md` 에 스토리북 구조 · 브랜치 전략 · 부품 검증 정리 (#550 "브랜치 전략" 절)
- README 개발 명령에 `storybook:*` 한 줄
- 승격 규칙: 앱 부품이 두 곳 이상 쓰이면 `packages/ui` 로 옮기고 스토리도 범용으로

## 사용자가 직접 할 것 (팀 작업 아님)
- 저장소 설정 "Automatically delete head branches" 켜기

## 나중 (이번 범위 아님)
- 화면 비교(스크린샷 기준 이미지) · 스토리북 배포 주소

## 확인 (test · PR 마다)
- 루트 `package-lock.json` 변경 없음
- 스토리 렌더 · a11y · play 통과 · 각 스토리북 로컬 실행 캡처 한 장(claude-desktop 에 보냄)
- 부품 검증이 바뀐 층에서만 도는지 (안 바뀐 PR 에서 건너뜀 확인)
- gate 통과

## 반영
- PR 마다 gate 통과 → claude-desktop 이 develop 머지 · 사용자에게 로컬 실행 방법 · 캡처
- 끝나면 #570 ④ · #550 체크 · main 반영 없음

