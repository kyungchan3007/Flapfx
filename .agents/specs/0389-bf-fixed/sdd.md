# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 영수증 자리를 다 찍힌 크기로 확보하고 찍히는 모션은 clip-path · transform · 투명도로 그 안에서만
- select 를 누를 수 없는 고정 글자로 교체 · 한도는 import-calc 규칙 한 곳(IMP-03)에서 읽음
- 입력칸에 aria-describedby 로 "미국 목록통관 기준" 연결 · 입력하면 자동 넘김 꺼짐 유지

## 파일 계획
- builder: apps/web/src/features/home/blackfriday/** (bf-hero.tsx · bf-receipt-view.tsx · bf-hero.css · use-bf-calc.ts · 필요하면 bf-copy.ts · bf-receipt.ts)
- test: blackfriday 단위 테스트 · apps/web/e2e/{home-bf,home-carousel}.spec.ts(select 검사를 고정 글자로 · 높이 변화 0 검사)
- .agents/specs/0389-bf-fixed/** · .agents/orchestration/TASKS.md

## 위험
- 글꼴 도착 전후로 줄 수가 달라져 높이가 바뀔 가능성
- 기존 select 기반 e2e 가 깨짐

## 검증 계획
- e2e: 여섯 폭 높이 변화 0 · 두 장 높이 같음 · 고정 글자 · 한도 계산
- 단위: 블프 계산 한도 고정

## 계획과 달라진 점
- 320~420px 에서 안내 줄(bf-note)이 글꼴 도착 뒤 2줄로 접혀 높이가 늘어남 · 480px 이하 min-height 2줄로 고정
- 첫 반응형 측정이 sr-only 1px 상자를 넘침으로 센 측정 오류 · 제외하고 다시 측정
