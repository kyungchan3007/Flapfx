# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 번호 고르는 계산을 순수 함수로 떼어 테스트(입력: 폴더 이름 · 브랜치 이름 · PR 제목 목록)
- `new-spec.mjs` 가 각 목록을 모아 그 함수에 넘김 · 실패한 목록은 건너뛰고 경고

## 파일 계획
- .agents/scripts/new-spec.mjs
- .agents/scripts/lib.mjs
- .agents/scripts/harness.test.mjs
- .agents/specs/0440-spec-number/**
- .agents/orchestration/TASKS.md

## 위험
- fetch 지연으로 spec:new 가 느려질 가능성
- 오래된 원격 목록으로 번호가 여전히 겹칠 가능성

## 검증 계획
- harness.test.mjs 단위 테스트 추가 · node --test
- 실제 저장소 spec:new 실행은 폴더가 생겨 하지 않음
- CI gate

## 계획과 달라진 점
- 구현 먼저 · 구현 전 FAIL 확인 없음
- 이 작업 번호와 0441 · 0442 는 고치기 전이라 손으로 매김
