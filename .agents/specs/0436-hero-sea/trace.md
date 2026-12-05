# Trace — 과정 기록

> 판단과 이유를 작업하면서 남긴다. 나중에 재구성하지 않는다

| 순서 | 단계 | 한 일 | 판단 · 이유 |
| --- | --- | --- | --- |

## 허점
<!-- 이번 작업에서 드러난 실수·구멍. 같은 허점이 두 번 나오면 하네스(검사·훅·린트)로 막는다 -->
| 1 | 시작 | 큐 qitem-20261203052118 잡음 · 접근성 2차 큐는 보류 메모 · spec:new --full | claude-desktop 인계(.tmp/team-reboot-1203.md): hero 먼저 · 캐러셀 계약 · 파일 10개 넘음 → Full |
| 2 | 계획 | prd · sdd 작성 · 블프 장은 목록에서 뺌 · 덱 훅 재사용 · APG group 방식 | 작업서 "바꿀 것 1" 세 장 · 접근성 2번 · 코드 구조 규칙(복제 금지) |
| 3 | 구현 | builder 커밋 6개(기간 · 덱 일반화 · C · A · 캐러셀 APG · 변경 기록) 푸시 4feb080a | 계획 밖 2곳(facts-card · use-trip-switcher)은 선택 인자 · 기본 동작 그대로 |
| 4 | 테스트 먼저 · 1차 확인 | test 15de58c8 · 구현 전 FAIL 확인 · 구현본 빌드 FAIL('/' 프리렌더: 함수 props 를 클라이언트 컴포넌트로) · 단위 2건(role-boundary sea-board.tsx · no-raw-color sea.css) → builder 수정 | 서버 → 클라이언트 경계에 함수를 넘김 · 색은 토큰만 |
| 5 | 확인 | test 79c6405c: typecheck · 단위 1121 · ui 323 · build PASS · e2e(home-sea · home-carousel · resp-audit) 139 PASS · 높이 상한 이하 · 넘침 0 · 로컬 axe 위반 0 · 숨은 초점 0 | e2e 실패는 테스트 가정 오류로 test 가 고침 · 구현 수정 없음 |
| 6 | PR | lead PR 열기(base develop) | 동작 변경 포함이라 design 라벨 없음 |
