# PRD: 무엇을 · 왜

## 문제
- 푸시마다 게이트가 13 ~ 18분 걸려 작업 진행이 어려움 (사용자 지적)
- 사용자 결정: 브랜치 전략을 세우고 e2e 를 바뀐 기능만 · 전체 e2e 는 하루 마무리에 · 나눠 돌리기는 하지 않음

## 목표
- 브랜치: main = 운영 · develop = 모으는 곳 · task/NNNN 은 develop 에서 땀
- e2e 를 PR 대상 브랜치에 따라: develop 은 연결표로 고른 spec · 넓은 화면만 / main 은 전체 · 두 프로젝트 / 조용한 파일뿐이면 없음
- 조용한 파일에 `rigs/**` 추가
- 단위 · 타입 · 린트는 CI 에서도 유지 · 팀은 로컬에서 단위 전체 뒤 푸시
- 경로 셋: 기능 작업(develop) · data · geo(develop 뒤 같은 날 main 반영) · 하루 마무리(develop → main fast-forward)
- 팀 문서 · 템플릿에 새 흐름 반영

## 비목표
- `.github/workflows/**` 변경 (워크플로 이름 · 잡 이름 gate 유지)
- e2e 샤드 · Playwright --only-changed · 예약 실행
- 이 PR 에서 e2e 실행 (Quick · 조용한 파일)

## 애매한 곳
- Full 루프라도 대상 develop 이면 같은 규칙 (lead 결정 · 전체는 하루 마무리)
- 연결표 위치 `.agents/e2e-map.json` (lead 결정 · 조용한 파일)
- 연결표 안 · 밖 파일이 같이 바뀌면 고른 spec 과 smoke 합집합 + 경고 (확인됨: claude-desktop)
- main push 이벤트는 e2e 없음 (PR 에서 이미 전체 확인)

## 완료 기준
- PR(base develop) 최신 커밋 CI gate SUCCESS · e2e 단계 없음
- 머지 뒤 첫 develop → main 반영도 e2e 없이 2 ~ 3분
