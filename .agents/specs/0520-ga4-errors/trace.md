# Trace: 과정 기록 (작업 0520)

> 판단과 이유를 작업하면서 남긴다. 나중에 재구성하지 않는다

| 순서 | 단계 | 한 일 | 판단 · 이유 |
| --- | --- | --- | --- |
| 1 | 읽기 | claude-desktop 작업서 · ga4-sync.ts · clicks.ts · snapshots.ts · 계약 · 어드민 유입 화면 · 오류 화면 훅 읽음 | 클릭 수(0359)와 같은 길: team_snapshots 한 장 · CHANGED 로 쓰기 최소 |
| 2 | 저장 방식 | 새 표 대신 key ga4-exceptions | 보호 파일(schema · 마이그레이션) 안 바꿈 · 28일을 매일 다시 받으므로 한 장으로 충분 · 쓰기 하루 1행 이하 |
| 3 | 문구 집계 | GA4 맞춤 측정기준(description · error_kind) 필요 · 서비스 계정은 읽기만 | 등록은 사용자 몫 · 등록 전엔 문구만 null 로 두고 수 · 경로는 저장 |
| 4 | 어드민 위치 | 새 경로 대신 /traffic 안 탭 | 접근 제한 · 메뉴 · e2e 를 건드리지 않음 |
| 5 | 배정 | builder 구현 · test 단위 · 스토리 | team.md 테스트 배치 기준 · 새 e2e 없음 |
| 6 | 구현 | builder 로컬 커밋 다섯(web · 계약 api · sync workflow · admin 탭 · changeset) · 옛 단언 2건은 test 몫으로 넘김 | 테스트를 우회하지 않음 · 계획 밖 두 파일은 sdd 에 적음 |
| 7 | 리뷰 1차 | 꼭 고침 3건: Promise 거부 외부 출처 · 깨진 응답이 지난 값 덮음 · 보호 파일 승인 | 앞 둘은 builder b56ef505 · 95953829 + test 검사 · 셋째는 사용자 harness-approved |

## 허점
- 다른 자리가 lead 폴더(.tmp/wt-lead-0520)에서 브랜치를 떠나 tsconfig 를 바꿈 · 원격 최신으로 맞춤 · 자리마다 자기 폴더 규칙 다시 알림
<!-- 이번 작업에서 드러난 실수·구멍. 같은 허점이 두 번 나오면 하네스(검사·훅·린트)로 막는다 -->
