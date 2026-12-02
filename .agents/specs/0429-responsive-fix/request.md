# 요청 원문

출처: claude-desktop 작업서(qitem-20261202092818-b237393715369807 · .tmp/responsive-fix/task.md)

# 작업 0429: 운영 화면 크기별 확인(responsive.yml) 고치기 · 새벽으로

## 요청 원문
"운영 화면 크기별 확인 (responsive.yml): 이게 언제 돌아가??" · "이거 새벽에 돌리자"
"responsive.yml: 매번 시간 초과로 끝납니다. 고쳐서 새벽으로 옮길지, 지울지 정해야 합니다. 이거 수정하고"

## 루프
Quick · 보호 파일(`.github/workflows/**`) → PR 에 사용자 `harness-approved` 필요

## 문제
- 최근 실행 전부 25분 시간 초과로 취소 (11-29 ~ 12-01 · 6회)
- 원인: 테스트 메뉴 목록이 옛것
  - 테스트 기대: 7개 (여행 타이밍 · 오늘 환율 · 통화 · 여행 물가 · 직구 계산 · 작업실 · GEO 측정)
  - 운영 지금: 5개 (여행 타이밍 · 오늘 환율 · 통화 · 여행 물가 · 직구 계산) · 작업실 · GEO 측정은 어드민으로 이전
  - 없는 링크를 기다리다 테스트마다 45초 초과 → 84개 × 재시도 → 25분 초과
- 실패 테스트: `apps/web/e2e-responsive/responsive.spec.ts:22` (모든 너비 · 모든 페이지)

## 할 일
1. `responsive.spec.ts`
   - `MENU` 를 운영 메뉴 5개로
   - 메뉴 목록은 하드코딩 대신 운영 메뉴 정의(사이트 머리말 메뉴 자료)에서 가져올 수 있으면 그쪽으로 · 어려우면 5개 고정
   - `PAGES` 확인: `/` · `/currencies` · `/currencies/USD` · `/prices` · `/flights` · `/calc` · `/about` (지금 모두 200)
2. `responsive.yml`
   - 예약: 새벽 한국 04:00 = `cron: "0 19 * * *"` (UTC) · 12:40 예약 삭제
   - `push`(main 머지 때) 실행 삭제 → 새벽 예약 + 손 실행만 (불필요한 CI 줄이기)
   - 머지 때만 쓰던 "사이트 배포 기다림(sleep 300)" 단계 삭제
3. 문서: `docs/architecture.md` 자동 검사 표의 이 줄 시간 · 조건 맞춤

## 확인 (test)
- 운영 사이트 대상 `test:responsive` 로컬 1회 (크롬만이어도 됨) · 통과 · 걸린 시간 기록
- 워크플로 반영 뒤 손 실행 1회는 main 반영 후 claude-desktop 이

## 반영
- develop PR → 라벨 → gate 통과 즉시 develop 머지
- 예약은 main 파일로만 돎 → main 반영은 사용자가 말할 때(골라 올리기)
- 이슈 · PR 글은 짧은 명사형 · 서명 줄 금지

