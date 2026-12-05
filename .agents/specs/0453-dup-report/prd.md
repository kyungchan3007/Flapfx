# PRD: 중복 코드 기록 (작업 0453 · Full)

> 순서 ③ · 묶음 #570 · 기록 이슈 #572 (lead 가 먼저 만듦 · 라벨 duplicate-report · enhancement)

## 문제
- 중복 코드를 공통으로 뺄지 판단할 기록이 없음
- 경고만 나오면 확인 흔적이 남지 않음 · 사용자 결정: 이슈 하나에 회차마다 댓글로 남김

## 목표
- 막지 않고 기록만: develop 머지마다 새 중복을 #572 에 댓글로 쌓고, 공통으로 뺄지는 사람이 판단

## 요구사항
- R1 jscpd(devDependency) · 대상 `apps/*/src` · `packages/*/src` 의 `*.{ts,tsx,css}` · 제외 테스트 · e2e · stories · fixtures · 생성 파일 · `tokens.css` · 최소 10줄 · 70토큰(시작값 · 너무 많으면 lead 조정 · 기록)
- R2 `.agents/scripts/dup-report.mjs`: jscpd JSON → 댓글 글 · 순수 함수(바뀐 파일 고르기 · 글 만들기 · 줄 링크 · 공통 후보 위치 제안) · 단위 테스트
- R3 새 워크플로(`.github/workflows/dup-report.yml`): push develop · workflow_dispatch · 그 푸시에서 바뀐 파일이 들어간 중복만 댓글 · 새 중복 없으면 댓글 없음 · 처음(또는 수동 `full` 입력) 한 번은 전체 요약(큰 것부터 상위 N + 전체 개수) · 실패해도 머지 · 배포 안 막음 · 이슈는 라벨 duplicate-report 로 찾음(#572) · 토큰 로그에 안 찍힘
- R4 댓글: PR · 커밋 링크 · 쌍마다 A 줄 범위 ↔ B 줄 범위 · 겹친 줄 수 · GitHub 줄 링크 · 공통 후보 위치(운영 · 어드민 둘 다 → packages · 같은 기능 폴더 → 그 도메인 공통 · 한 앱 → src/shared) · 체크박스 "공통으로 뺌 / 그대로 둠(이유)" · 짧은 명사형 한국어
- R5 team.md 한 줄: 중복 코드 기록 이슈 #572 에 후보가 쌓임 · 공통으로 빼는 작업은 사용자 결정 뒤

## 비목표
- 중복 정리 리팩터링 · 스토리북 · main 반영

## 애매한 곳
- 루프 Quick 또는 Full 은 lead 판단(Full)
- jscpd 기준(10줄 · 70토큰)은 시작값 · 너무 많으면 lead 조정
- 보호 파일(워크플로 · 하네스 스크립트 · `package-lock.json`) 변경이라 사람 harness-approved 필요

## 완료 기준
- 단위: 바뀐 파일만 고르기 · 새 중복 없으면 댓글 없음 · 댓글 글 모양 · 줄 링크
- 수동 실행 한 번으로 #572 첫 요약 댓글(머지 뒤 develop 또는 브랜치 workflow_dispatch) · 토큰 값 로그에 안 찍힘
- gate 통과
