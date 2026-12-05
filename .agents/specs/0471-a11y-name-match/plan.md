# 0471 접근성: 보이는 글과 낭독 이름 맞춤 (Quick · #604)

작업 의도: [prd.md](prd.md) · [sdd.md](sdd.md) · 시안 `.tmp/a11y-name-mock/mock.png`

## 원칙
- 접근 이름은 화면에 보이는 글로 시작 · 자세한 뜻은 뒤에 " · " 로
- 장식 글자 aria-hidden
- 화면 글 · 크기 · 높이 · 위치 그대로

## 고칠 것 (6종)
- 홈 통화 줄 링크 · 게이지 눈금 aria-hidden
- 통화 목록 줄 링크
- 여행 물가 환율 칩
- 여행 타이밍 "도시 더 보기" ▼ aria-hidden
- 가장 싼 날 칩
- 달력 날짜
- 이름 규칙은 순수 함수 (2곳 이상이면 공통)

## 구현 판단 (lead 결정 12-04)
- axe 는 `aria-hidden` 이어도 화면에 보이는 글 전부를 이름에서 찾고, 이웃 요소 글을 공백 없이 붙여 읽음 → 요소 사이에 공백 글자 노드
- 홈 눈금 글은 CSS `::before` 로 (글자 노드 아님 · 모양 그대로)
- 통화 목록 줄은 aria-label 을 없애고 내용 + 끝 sr-only (좁은 화면에서 숨는 코드는 이름에서도 빠짐) · 그 줄 국기는 aria-hidden
- 좁은 화면 도시 더 보기 이름은 "+N · 도시 N곳 더 보기" (보이는 "+N" 으로 시작)
- 홈 통화 줄은 접힌 알약 상태에서 글이 숨어 aria-label 유지 · 국기 자리 aria-hidden

## 파일 10개 넘는 이유
- 6종 부품 · 이름 함수 · 각 부품 테스트 · 옛 이름 기대 테스트 · e2e 가 함께 바뀜 · 계약 변경 없음 · 화면 변화 없음

## 계획 밖 변경 이유
- apps/web/e2e/flights-chips.spec.ts: "동남아 묶음" 검사가 그날 받은 공항(CXR 받은 적 없음)에 기대 · 12-04 CXR 자료가 생겨 낡음 · 자료에 기대지 않게 고침 (이 작업과 무관 · main PR e2e 에서 걸릴 것이라 같이)

## 파일 계획
- apps/web/src/features/home/**
- apps/web/src/features/currencies/**
- apps/web/src/features/prices/**
- apps/web/src/features/flights/**
- apps/web/src/shared/**
- packages/ui/src/**
- apps/web/e2e/**
- apps/web/e2e-responsive/**
- .agents/e2e-map.json
- .changeset/*.md
- .agents/specs/0471-a11y-name-match/**
- .agents/orchestration/TASKS.md

## 확인 (test · #348 ③)
- 6종 각각 접근 이름이 보이는 글로 시작
- axe label-content-name-mismatch 0 (develop 미리보기 · 375 · 1280 · 크롬 · 머지 전엔 이 브랜치 미리보기)
- 기존 접근 이름 기대 테스트를 새 이름으로 · 높이 · 위치 그대로

## 판단 기록 (lead · test 발견)
- axe 는 이웃 요소 글을 공백 없이 붙여 읽음 → 요소 사이 공백 텍스트 노드 · 홈 눈금 글은 DOM 글이 아니게
- 폭마다 보이는 글이 다른 곳(375 통화 줄 · 375 더 보기)은 aria-label 대신 내용에서 이름 · 숨기는 글은 display:none · 설명은 끝 sr-only
- aria-label 은 내용으로 안 될 때만

## 확인 기록 (test · f832046f)
- 단위 web 1191 · ui 298 · typecheck · lint · 빌드 · 새 · 고친 e2e 66 통과
- axe 이름 불일치 0 (로컬 빌드 4페이지 × 375 · 1280) · 높이 · 위치 develop 미리보기와 320 · 375 · 768 · 1280 같음
- 안 본 것: 낭독기로 듣기 · 이 브랜치 미리보기 axe
