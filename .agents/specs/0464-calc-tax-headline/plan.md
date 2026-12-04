# 0464 패치(버그): 직구 세금 제목 줄임 · 제목 밀림 없앰 (Quick)

요청: [request.md](request.md) · 시안 `.tmp/calc-long-mock/mock-w390.png` · w320 · w768

## 고칠 것
- `calcHeadline` 세금 제목: "세금 약 N원이 붙습니다" (예시대로 숫자와 "원" 붙여 씀)
- 금액 줄임 순수 함수 하나: 1만 미만 그대로 · 만 단위 반올림 · 억 단위 반올림 · 1조 이상 조 소수 첫째
- 강조 · 굴림은 금액 부분에 지금처럼 · 결과 카드 · 요약 띠 · 숨은 알림은 원 단위 그대로 · 다른 제목 그대로

## 파일 계획
- apps/web/src/features/import-calc/**
- packages/shared/src/format/**
- packages/ui/src/lib/text/emphasis.ts
- apps/web/e2e/**
- .agents/e2e-map.json
- .changeset/*.md
- .agents/specs/0464-calc-tax-headline/**
- .agents/orchestration/TASKS.md

## 계획 밖 변경 이유
- packages/ui/src/lib/text/emphasis.ts: 강조 · 굴림이 "126만"처럼 만 · 억 · 조까지 한 덩어리가 되게

- 만 · 억 · 조 뒤 "원"은 띄어 씀("126만 원"): 확정 시안 표기 · 붙여 쓰면 320 · $99,999 · 13% 에서 세 줄(48px 밀림) · 1만 미만은 "8,420원"

## 확인 (test)
- 줄임 함수 경계값: 8,420 · 9,999 · 10,000 · 1,262,251 · 32,630,199 · 1억 근처 · 4억 근처 · 1조 근처 · 16,113,839,998,388 · 반올림이 단위를 넘는 경우(예: 9,999.6만)
- 물건 값 칸 위치가 빈칸 상태와 같음: 1440 · 768 · 390 · 320 × ($5,000 · 8% · $99,999 · 13% · $9,999,999,999 · 100%)
- 숨은 알림은 원 단위 그대로
