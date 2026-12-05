# PRD: 무엇을 · 왜

## 문제
- main 반영 PR #487 어드민 e2e: 휴대폰에서 /session 실패 경로일 때 상단 메뉴 첫 링크가 글꼴 교체 순간 약 3.78px 움직임(`company-nav.spec.ts:315`)
- 0408 이 고친 다른 경로는 통과 · 리눅스 CI 에서만 드러남

## 목표
- 리눅스에서도 글꼴 교체 때 메뉴 자리 변화 0.25px 안
- develop PR · gate · 머지 뒤 #487 재실행

## 비목표
- 허용 오차 0.25px 완화
- 메뉴 배치 변경(로고 옆 이동 등)
- main 머지 · admin 브랜치 fast-forward(claude-desktop 몫)

## 애매한 곳
- 사용자 결정: 지금 배치 유지 · 대체 글꼴 값만 다시 맞춤
- 사용자 결정: 어드민 작업 브랜치는 이름 앞에 admin · 운영 작업은 붙이지 않음
  - `admin/` 아래 이름은 git 이 막아 `admin-NNNN-이름` 으로 씀

## 완료 기준
- [ ] develop PR 최신 커밋 gate PASS
- [ ] 이 브랜치에서 돌린 어드민 e2e(리눅스) company-nav 통과
