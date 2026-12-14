# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- origin/admin 에서 브랜치 · apps/admin · packages 를 0567 브랜치 판으로 통째 교체 (develop 에서 지운 파일도 지움)
- 어드민 단위 테스트가 읽는 docs/project-facts.md 도 develop 판으로
- `npm install --package-lock-only` 로 lock 의 워크스페이스 버전만 맞춤

## 파일 계획
- apps/admin/**
- packages/**
- docs/project-facts.md
- package-lock.json (보호 파일 · harness-approved 필요)
- .agents/specs/0568-admin-reflect-1214/**

## 계획 밖 변경 이유

## 위험
- develop 에서 지운 어드민 e2e spec 이 함께 빠져 admin push 의 어드민 e2e 실행 기록이 실패할 수 있음 (배포는 막지 않음)
- 라벨 전에는 prep 실패

## 검증 계획
- 로컬: 어드민 · 공통 패키지 타입 검사 · lint · 단위 · 어드민 빌드
- CI gate
