# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 새 스크립트 .agents/scripts/token-record-check.mjs
  - 순수 부분(테스트 대상)
    - isTaskPr(title): "작업 NNNN" 으로 시작
    - hasRecord(bodies): 댓글 중 "자리별 토큰" 이 들어간 것이 있음
    - missingPrs(prs, commentsByPr, since): 대상 PR 중 기록 없는 번호
    - message(missing): 빠진 번호 · "hav-pr-tokens 스킬로 자리별 토큰 댓글을 남기세요" 한 줄
    - fresh(cache, now): 보관한 결과가 10분 안인지
  - 실행 부분
    - 저장소 이름은 gh repo view 로 실제 이름을 받음 (원격 주소가 옛 이름이라)
    - PR 목록: pulls 목록 API (state closed · base develop · updated 최신 순 · 100건씩) 를 쪽마다 읽음
      - merged_at 이 2026-12-14 이후 · 제목 "작업 NNNN" 만 고름
      - 머지된 PR 은 updated_at 이 merged_at 이후 → 쪽의 마지막 updated_at 이 2026-12-14 보다 이르면 멈춤 (상한 없이 전부 · 앞 몇 쪽만 읽음)
    - 기록 확인 안 된 PR 만 댓글 조회 (쪽 나눔 끝까지)
    - 결과를 .tmp/token-record-check.json 에 (확인 시각 · PR 목록 · 기록된 PR 번호)
    - 10분 보관은 PR 목록 · 기록된 번호만 · 빠진 번호는 커밋마다 다시 조회 (댓글을 남기면 바로 풀림)
    - 빠진 PR 이 있으면 exit 1 · gh 실패 · 없음이면 경고 줄 뒤 exit 0
- .husky/pre-commit: precommit-scan 다음 줄에 node .agents/scripts/token-record-check.mjs || exit 1
- 우회: 기존 hook-bypass-guard 가 --no-verify · HUSKY=0 을 막으므로 그대로

## 파일 계획
- builder
  - .agents/scripts/token-record-check.mjs (새 · 보호)
  - .husky/pre-commit (보호)
- test
  - .agents/scripts/token-record-check.test.mjs (새 · 보호)
- .agents/specs/0562-token-record-hook/**

## 위험
- PR 이 많아지면 읽는 쪽이 늘어 느려짐 → 10분 보관 · 날짜 이전 쪽에서 멈춤
- 머지 직후 토큰 댓글을 남기기 전까지 모든 자리의 커밋이 막힘 → 의도한 동작 · 알림에 채우는 방법
- gh 조회가 커밋마다 돌면 느려짐 → 10분 보관 · 기록 확인된 PR 은 다시 안 봄
- 네트워크 문제로 일이 멈춤 → 실패면 경고만
- 보호 파일 → PR 에 사람 승인 필요

## 검증 계획
- 단위: 순수 함수 (대상 PR 고르기 · 기록 인정 · 빠진 목록 · 알림 · 보관 시간)
- 손 실행: 빠진 PR 이 있을 때 막히는 알림 한 줄 확인
- 리뷰(review 자리) · CI gate

## 허점
- 원격 주소가 옛 저장소 이름이라 gh 검색이 빈 목록 → 막지 못했음 (builder 실제 조회로 확인) · 실제 이름을 받아 씀
- 처음 구현은 최근 100건에서 끊었고, 다음 구현은 검색 API 라 1000건 상한 → 둘 다 오래된 누락이 사라짐 (리뷰 꼭 고침 두 번) · pulls 목록 API 를 날짜까지 읽는 방식으로 바꿈
- 로컬 보관 파일(.tmp/token-record-check.json)을 손으로 고치면 우회됨 · 로컬 훅이라 막지 않음 (리뷰 권함 · 의도적 변조는 우회 금지 규칙 위반)
