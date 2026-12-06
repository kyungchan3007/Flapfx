# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- test 가 CI 로그(run 47679960767)에서 실패마다 첫 오류를 읽고 원인을 나눔
- 기대값만 틀린 spec 은 test 가 고침
- 화면이 깨진 곳은 test 가 builder 에게 넘기고, builder 가 고친 뒤 test 가 확인
- develop 에 머지 → lead 가 같은 변경을 release/2026-12-07-1 에 가져와 PR #669 다시 검사

## 파일 계획
- apps/web/e2e/**
- apps/web/src/features/** (화면이 실제로 깨진 경우만)
- apps/web/src/shared/** (화면이 실제로 깨진 경우만)
- .agents/specs/0498-main-e2e-fix/**

## 계획 밖 변경 이유

## 위험
- 기대값을 화면에 맞추다 실제 버그를 덮을 수 있음 → 접근성 · 높이 고정(no-layout-shift) 검사는 기대값을 낮추지 않음
- 전체 e2e 는 로컬에서 돌리지 않음 → 바꾼 spec 만 로컬, 전체는 PR #669

## 검증 계획
- 바꾼 spec 로컬 실행
- develop PR gate
- PR #669 전체 e2e

## 허점
- 작업 폴더의 npm install 이 package-lock 버전 줄을 바꿔 커밋에 섞임(보호 파일 실패) → develop 그대로 되돌림
- 작업 PR 마다 바꾼 화면의 spec 만 돌려, 같은 문구를 보는 다른 spec 의 실패가 main 반영 때 한꺼번에 드러남
