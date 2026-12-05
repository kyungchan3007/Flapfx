# 0467 패치(버그): 항공권 빈 결과 공항을 같은 날 재시도 회차에서 받기 (Quick · #596)

작업 의도: [prd.md](prd.md) · [sdd.md](sdd.md)

## 루프 판단 (lead)
- Quick: 바뀌는 파일이 적고(예약 처리 · 항공권 수집 · 일정 판정 · 도메인 문서 한 줄 · 테스트) · API 응답 · 스키마 · 바인딩 계약이 그대로 · 여러 세션 작업 아님
- 도메인 규칙 AIR-02 문구는 바뀌지만 "받은 공항은 다시 안 부름 · 무료 한도 안" 이라는 불변식은 그대로 · 재시도 회차에 빠진 공항만 더함

## 고칠 것
- 재시도 회차(13:30 · 15:00)에서도 항공권 수집 부름: 월 · 수 · 금만 · 그날 받은 공항 건너뜀 · 빠진 공항 없으면 호출 0 · 과세환율 · KOSIS · ECOS 는 첫 회차만 · 항공권 실패가 다른 일에 번지지 않음
- 재시도 회차에서 항공권 줄이 새로 저장되면 기존 다시 빌드 요청 경로로 요청 (새 경로 만들지 않음)
- 빈 결과 공항도 실행 기록 메시지에 공항 코드 · 하나라도 빠지면 예약 로그 level warn · 상태 값 종류 그대로
- `docs/domain/airfare-calendar.md` AIR-02 문구 · 호출 수 조건 · `due.ts` 주석 · `due.test.ts` 설명
- 보호 파일(schema · 마이그레이션 · wrangler · workflows)을 건드려야 하면 멈추고 lead 에

## 구현 판단
- 다시 빌드 요청은 환율의 배포 훅 호출을 `requestRebuild` 로 빼서 같이 씀
- 재시도 회차에서 부를 것이 없으면(화 · 목 · 다 받음) 로그 없음
- 전부 빈 결과면 상태는 지금처럼 empty (메시지가 생겨도 error 로 바뀌지 않게 판정에서 메시지 조건 제거)

## 파일 계획
- apps/api/src/scheduled/**
- apps/api/src/features/airfare/**
- apps/api/src/features/fx/collect/**
- apps/api/src/features/monitor/**
- docs/domain/airfare-calendar.md
- .changeset/*.md
- .agents/specs/0467-airfare-retry/**
- .agents/orchestration/TASKS.md

## 확인 (test · #348 ③)
- 재시도 · 월수금 · 빠진 공항 → 그 공항만 호출 · 빠진 공항 없음 → 0회 · 화목 → 0회
- 재시도에서 저장 있으면 다시 빌드 요청 · 없으면 없음
- 첫 회차 일부 빈 결과 → 메시지에 공항 코드 · warn · 상태 ok
- 키 값이 메시지 · 로그에 없음 (AIR-04 유지)

## 머지 뒤
- `docs/data-health.md` 의 "재시도 회차는 항공권 수집 없음" 문장은 data 가 다음 점검 기록 때 고침 (이 PR 파일 계획 밖 · data 담당)
- 다음 월 · 수 · 금 재시도 회차 실행 기록 확인 (데이터 지킴이 점검 항목) · #596 은 12-07 결과 확인 뒤 닫음

## 확인 기록 (test · b04840a9)
- 구현 전 새 테스트 6건 FAIL → 구현 뒤 api 560 · typecheck · lint 통과
- 안 본 것: 실제 SerpApi · 운영 실행 기록 (머지 뒤 월수금)
