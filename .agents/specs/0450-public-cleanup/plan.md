# 0450 공개 저장소 정리 (Quick · 문서만)

작업 의도: [prd.md](prd.md) · [sdd.md](sdd.md)

## 할 일
1. 지원 회사 이름: 0369 request 토큰 이름 속 회사 이름 → `apply-company-1125`
2. 열람 추적 원문: 0326 request 13 · 38행 뒷부분 → "(공개 저장소라 일부 가림 · 12-03 사용자 결정)" · 앞부분 그대로
3. 내 PC 경로: 저장소 절대 경로 → 저장소 기준 상대 경로 · 이력서 폴더 경로 → "(로컬 이력서 폴더)/파일 이름" · 14개 파일
4. 피그마 파일 키: .agents/specs 9곳 주소 · 키 → "피그마 파일(키 생략)" · 프레임 이름은 남김 · README.md · docs/design.md 는 남김(사용자 결정 10:44) · 코드 · 설정에서 키를 쓰는 곳 없음

## 파일 계획
.agents/specs/0326-admin-token-gate/request.md
.agents/specs/0369-welcome-per-token/request.md
.agents/specs/0168-redesign-foundation/**
.agents/specs/0169-redesign-home/**
.agents/specs/0170-redesign-pages/**
.agents/specs/0175-user-photos/**
.agents/specs/0335-readme-figma-url/**
.agents/specs/0399-rate-ticker/**
.agents/specs/0214-design-geo-log/**
.agents/specs/0248-unslop-prices-currency/**
.agents/specs/0249-unslop-others/**
.agents/specs/0405-readme-renew/**
.agents/specs/0407-error-screens/**
.agents/specs/0432-a11y-first/**
.agents/specs/0433-patch-main-gate/**
.agents/specs/0450-public-cleanup/**
.agents/orchestration/TASKS.md

## 계획 밖 변경 이유
- .agents/orchestration/TASKS.md: 작업 보드 줄 추가 · 0442 머지됨 표시
- 바뀐 파일 19개(Quick 기준 10 넘음): 같은 종류의 문서 글 바꿈뿐이라 Quick 유지
- 공개 저장소 개인정보 · 오해 소지 가림 (사용자 결정 12-03) · AGENTS.md 규칙 2 "요청 원문 고정"의 예외

## 그대로 둔 것
- `/Users/me/notes.md`(harness.test.mjs): 밖 쓰기 차단 테스트용 가짜 경로
- `~/.claude/projects/.../memory/` 류(0001 · 0069 · outside-guard.mjs · HANDOFF.md): 사용자 이름 없는 일반 경로
- HANDOFF.md `~/Documents/develop/harness-lab`: 사용자 이름 없음 · lead 범위 밖 파일

## 확인
- 피그마 키 검색: .agents 0건 · README.md 1 · docs/design.md 1 남음(사용자 결정으로 남김)
- 작업서의 세 검색(회사 이름 · 추적 원문 · 사용자 홈 경로) 모두 0건 (lead 확인)
- 새 테스트 없음(문서만) · gate
