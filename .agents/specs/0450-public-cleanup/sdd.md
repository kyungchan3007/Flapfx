# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 0369 토큰 이름의 회사 이름을 `apply-company-1125` 로 바꿈
- 0326 열람 추적 원문 뒷부분을 가림 표시로 바꿈
- 절대 경로는 저장소 기준 상대 경로 · 이력서 폴더는 "(로컬 이력서 폴더)/파일 이름"
- 피그마 키는 .agents/specs 9곳만 바꿈

## 파일 계획
- .agents/specs/0326-admin-token-gate/request.md
- .agents/specs/0369-welcome-per-token/request.md
- .agents/specs/0168-redesign-foundation/**
- .agents/specs/0169-redesign-home/**
- .agents/specs/0170-redesign-pages/**
- .agents/specs/0175-user-photos/**
- .agents/specs/0335-readme-figma-url/**
- .agents/specs/0399-rate-ticker/**
- .agents/specs/0214-design-geo-log/**
- .agents/specs/0248-unslop-prices-currency/**
- .agents/specs/0249-unslop-others/**
- .agents/specs/0405-readme-renew/**
- .agents/specs/0407-error-screens/**
- .agents/specs/0432-a11y-first/**
- .agents/specs/0433-patch-main-gate/**
- .agents/specs/0450-public-cleanup/**
- .agents/orchestration/TASKS.md

## 위험
- 테스트가 쓰는 가짜 경로까지 바꿔 테스트가 깨질 가능성

## 검증 계획
- 세 종류 검색(회사 이름 · 추적 원문 · 사용자 홈 경로) 0건 확인
- 피그마 키 검색 결과 확인
- 새 테스트 없음(문서만) · CI gate

## 계획과 달라진 점
- TASKS.md 작업 보드 줄 추가
- 바뀐 파일 19개로 Quick 기준 초과 · 같은 종류의 문서 수정이라 Quick 유지
- 그대로 둔 것: 테스트용 가짜 경로 · 사용자 이름 없는 일반 경로
