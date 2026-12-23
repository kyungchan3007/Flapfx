# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 원인: `subsets: ["latin"]` 인데 187개가 된 이유 (확인됨)
- Next.js 16.4.6 의 `find-font-files-in-css.js` 는 Google CSS 를 위에서 아래로 읽으며, `@font-face` 위의 주석(`/* latin */`)으로 지금 묶음을 기억함
- IBM Plex Sans KR 의 CSS 는 굵기마다 한글 조각 92개 → latin-ext → latin 차례이고, **한글 조각에는 주석이 없음**
- 그래서 굵기 600 · 700 의 한글 조각은 바로 앞 굵기의 마지막 묶음인 `latin` 으로 셈
  - 400: 한글 92개는 앞 주석이 없어 제외 · latin 1개
  - 600: 한글 92 + latin 1 · 700: 한글 92 + latin 1
  - 합계 1 + 93 + 93 = 187
- 같은 Next.js 함수에 실제 Google CSS 를 넣어 재현함 (2026-12-23): 전체 282개 · `["latin"]` 이면 187개 · 미리 받기를 끄면 0개

## 접근
- `apps/web/src/app/layout.tsx` 의 `IBM_Plex_Sans_KR({ … })` 에 `preload: false` 하나를 더함
  - `weight` · `subsets` · `variable` · `display: "swap"` 은 그대로
  - 대체 글꼴 크기 맞춤(`adjustFontFallback` 기본값)은 미리 받기와 따로 정해지므로 그대로 남음
- 위 주석에 한 줄: 한글 조각에 묶음 이름이 없어 미리 받기를 켜면 187개를 모두 받음 (작업 0636)
- `.changeset/0636-font-preload.md`: `"@hav/web": patch` · 방문자가 읽을 한 줄 (예: 처음 열 때 받는 글꼴을 줄여 화면이 더 빨리 뜸)

## 대안
- `subsets` 를 비움: 미리 받기를 켠 채 비우면 Next.js 가 빌드 오류를 냄
- latin 3개만 미리 받기: 설정으로는 고를 수 없음 · 한글 화면이라 이득도 작음
- 굵기마다 따로 불러오기: 글꼴 이름이 셋으로 나뉘어 굵기 지정이 깨짐

## 파일 계획
- apps/web/src/app/layout.tsx (builder)
- .changeset/0636-font-preload.md (builder)
- apps/web/src/checks/font-readability.test.ts (test)
- .agents/specs/0636-font-preload/** (lead · `results.md` 는 test)

## 계획 밖 변경 이유
- 없음

## 위험
- 글꼴을 늦게 알게 되어 대체 글꼴이 잠깐 보이는 시간이 길어질 수 있음 → 느린 통신으로 CLS 와 바뀌는 모습을 확인
- 미리보기는 운영 API · 운영 자료를 씀. 어제 스테이징(시험 자료)과 조건이 달라 어제 값과 바로 빼지 않음 → 같은 시간에 develop 미리보기(이전)와 브랜치 미리보기(이후)를 번갈아 잼
- Worker 요청은 계정 전체 하루 10만 건: 아래 측정은 66번 열기 · 한 번에 많아야 20건으로 잡아 약 1,300건

## 검증 계획
- 작업 종류: 동작이 바뀜(받는 글꼴) → 기능 테스트 하나
- 테스트 위치: 단위. `font-readability.test.ts` 의 "글꼴 불러오기" 묶음에 `IBM_Plex_Sans_KR` 설정이 `preload: false` 인지 하나 · 새 e2e · 스토리 없음
- 측정 (test · PR 의 브랜치 미리보기가 뜬 뒤 · 측정 중 이 PC 에서 다른 빌드 없음)
  - 이전: `https://develop-agents-auto-web.developfff.workers.dev` · 이후: 이 브랜치 미리보기
  - 먼저 `curl` 로 두 주소 HTML 의 글꼴 미리 받기 링크 수를 셈 (기대 187 → 0). 다르면 측정하지 않고 보고
  - A. 어제와 같은 도구 · 옵션(Lighthouse 12.8.2 · 0633 sdd 의 명령): `/` · `/flights` · `/currencies/USD` · `/calc` × 모바일 · 데스크톱 × 3번 × 이전 · 이후 = 48번
  - B. 느린 통신을 실제로 건 것(위 모바일 명령에 `--throttling-method=devtools`): `/` · `/calc` · `/currencies/USD` × 3번 × 이전 · 이후 = 18번 → CLS · 관측 LCP · 밀린 요소
  - 이전 · 이후를 번갈아 잼 · 칸마다 중앙값(최소~최대) · 원본 JSON 은 작업 폴더 `.tmp/perf-0636/`
  - B 의 이후에서 `/calc` 의 화면 흐름 그림(`screenshot-thumbnails`)으로 글꼴이 바뀌는 모습을 확인
- 화면 확인: 두 미리보기의 `/` · `/calc` 를 1280 · 390 으로 캡처해 글꼴 · 줄바꿈이 같은지 비교
- 결과: `.agents/specs/0636-font-preload/results.md` · 운영과 같은 조건이 아님을 첫머리에 적음
- 커밋 경고 판단: `bg-surface text-fg` 7개 파일 → 그대로 둠 (이번에 바꾸지 않은 기존 줄)

## 허점
- 어드민(`apps/admin/src/app/layout.tsx`)도 같은 글꼴 설정이라 같은 문제가 있을 것으로 보임 (재지 않음 · 이번 범위 밖)
- 실험에서 좋아진 것을 보고도 원인 숫자(187)를 끝까지 풀지 않고 넘어갔음 → 이번에 같은 함수로 재현해 확인
