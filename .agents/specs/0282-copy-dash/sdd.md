# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 코드 · docs/domain 과 사실 대조 뒤 문구 교체
- 메타 · 구조화 자료에 같은 문구가 있으면 함께 수정
- 안내 줄 삭제는 표시 조건 변경이라 평소 PR

## 파일 계획
- apps/web/src/features/{travel-price,import-calc,about}/**
- packages/ui/src/** (입력 칸 안내 글이 부품에 있으면)
- apps/web/src/app/** (메타 · 구조화 자료에 같은 문구가 있으면)
- apps/web/e2e/** · **/*.test.ts(x) (test)
- .agents/specs/0282-copy-dash/** · .agents/orchestration/TASKS.md

## 위험
- 도움말이 짧아져 직구 폼 높이가 상태마다 달라지면 밀림 발생

## 검증 계획
- 옛 문구 고정 단위 · e2e(calc-roll · airfare-calendar · no-photos · calc-design)를 새 문구로
- 새 e2e copy-dash: 달력 제목 · 소개 물음표 · 직구 문구 · 옛 문구 없음 · 예시 표시가 사라지거나 오류가 떠도 입력 카드 높이 그대로

## 계획과 달라진 점
- 직구 폼 높이 보정 추가(작업서 밖 내용): 1024px 에서 상태마다 폼 높이가 20px 달라져 예시 안내 · 좁은 칸 오류 두 줄 자리를 미리 잡음 · 보이는 모양 변화 없음
