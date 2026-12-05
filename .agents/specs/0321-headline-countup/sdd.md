# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 기존 CountUp(packages/ui/src/components/motion/count-up.tsx)과 use-count-up 의 from 을 재사용
- EmphText 에 숫자 조각을 CountUp 으로 그리는 선택 옵션 추가
- underline 은 값이 바뀌면 밑줄 애니메이션 재생: 지금은 key 가 조각 순서라 span 이 재사용되는 문제 해결
- 로직은 훅 · lib 에 · tsx 는 그리기만
- 운영 화면 모션 변경이라 `.changeset` 에 `"@hav/web": patch`

## 파일 계획
- packages/ui/src/components/text/emph.tsx · packages/ui/src/lib/text/emphasis.ts · packages/ui/src/components/motion/count-up.tsx · packages/ui/src/hooks/{motion,count}/** · 옮긴 훅을 가져오는 packages/ui 파일 (builder)
- apps/web/src/features/import-calc/** · apps/web/src/features/prices/** (builder)
- .changeset/*.md (builder)
- 위 옆 *.test.ts(x) · apps/web/e2e/** · .agents/e2e-map.json (test)
- .agents/specs/0321-headline-countup/**
- .agents/orchestration/TASKS.md

## 위험
- 새 훅 추가로 한 폴더 훅 4개 규칙(role-boundary.test.ts) 초과 가능
- 크롤러가 읽는 글이 중간 값이 되지 않도록 서버 그림은 최종 값 유지 필요

## 검증 계획
- 요구별 기능 테스트(단위 · e2e)
- CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- 숫자 세기 훅 두 개(use-count-up · use-tracked-count)를 packages/ui/src/hooks/count/ 로 묶음: hooks/motion 이 5개가 되어 규칙에 걸림
- 옮긴 훅을 가져오는 destination-table.tsx · use-range-motion.ts 와 테스트 4개는 import 경로만 수정
