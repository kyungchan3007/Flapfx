# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `flights-graph.tsx` 하나를 홈 · /flights 가 같이 쓰므로 부품 한 곳만 수정
- 값이 없는 선은 그리지 않고 라벨도 만들지 않음
- `cheapMonth`(travel-index.ts)가 12달 모두 값 2개 이상을 요구해 null 이 되던 규칙을 홈 `travelTiming` 과 같은 규칙으로 맞춤
- 담당: builder 한 명이 테스트까지 (Quick)

## 파일 계획
- .agents/specs/0181-flights-graph/**
- .agents/orchestration/TASKS.md
- apps/web/src/features/travel-price/**
- apps/web/src/features/home/**
- apps/web/src/lib/**
- apps/web/src/shared/**
- packages/ui/src/components/**
- packages/ui/src/lib/**
- apps/web/e2e/**

## 위험
- 끝 라벨끼리 겹침 · 좁은 화면에서 잘림

## 검증 계획
- 단위 테스트(라벨 값 · 범례 상태 · 눈금) · Quick 게이트 · 미리보기 두 화면 두 폭

## 계획과 달라진 점
- 배포 확인 뒤 /flights 큰 제목 "준비 중" 문제를 같은 작업에 추가
