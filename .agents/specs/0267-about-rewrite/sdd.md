# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 구현 전 builder 가 칸별 글을 코드 · `docs/domain/` 과 대조해 보고
- 맞으면 `criteria.ts` 의 `ABOUT_CARDS` 교체 한 커밋
- `lib/` 파일이 바뀌어 평소 PR(design 라벨 없음)

## 파일 계획
- apps/web/src/features/about/lib/criteria.ts
- apps/web/src/features/about/components/** (8번 링크 · 칸 수가 화면에 묶여 있으면)
- apps/web/src/app/about/** (메타 · 구조화 자료가 본문을 쓰면)
- apps/web/src/features/about/**/*.test.ts(x) · apps/web/e2e/** (test)
- .agents/specs/0267-about-rewrite/** · .agents/orchestration/TASKS.md

## 위험
- 사용자가 본 글과 사실이 다르면 화면에 틀린 설명이 나감

## 검증 계획
- 사실 대조: 수집 시각(cron) · 판정 기준(signal.ts) · 직구 과세환율 규칙 · 방문 집계 코드
- `criteria.test.ts` 등 테스트 · CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- 사실 대조 결과 6번(과세환율이 항상 쓰이지 않음) · 7번(전체 방문이 아니라 봇 · AI 유입만 셈)이 달라 구현을 멈추고 사용자 확인
- 사용자 결정으로 두 칸은 팀 추천 문구로 바꿔 진행
