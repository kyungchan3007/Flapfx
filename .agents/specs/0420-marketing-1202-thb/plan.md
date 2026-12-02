# 계획

## 무엇을 · 왜
- 12-02 태국 바트 캐러셀(https://www.instagram.com/p/DgbpRIRD4I_/ · 2026-12-02T03:59:31Z 게시)을 어드민 알리기 탭이 읽는 알리기 묶음 docs/marketing/2026-12-02/ 에 기록한다. 형식은 docs/marketing/2026-11-30 과 같게: image.png(표지 · carousel-1) · 문구.md. 본문 · 대체 글은 .tmp/marketing/cm-sian/out-2026-12-02-THB/post-1202-thb.md 그대로 · 숫자 지어내지 않음.
- 숫자 대조(lead · 12-02): flapfx.com/bff/signal/THB latest 2026-12-02 · 39.03 · range 39.03 ~ 41.65 · median 39.855.
- 작업 종류 ①: 자료 · 새 테스트 없음.

## 애매한 곳
- 머지: 작업서에는 "lead 가 PR · 머지"로 되어 있으나, 사용자 지시에 따라 사람이 "머지해" 한 뒤에만 머지한다. (확인됨: 사용자 세션 지시)

## 파일 계획
- docs/marketing/2026-12-02/{image.png,문구.md}
- .agents/specs/0420-marketing-1202-thb/**
- .agents/orchestration/TASKS.md

## 계획 밖 변경 이유

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate)
- [ ] 사람이 "머지해" 한 뒤 develop 머지

## 허점
- hav 팀 안에 인스타 게시 수단이 없어 첫 게시 승인 때 geo 가 막혔다. 게시 스크립트(.tmp/ig-1124-usd/post-thb.mjs)는 팀 밖에만 있었다.

## 번호 변경
- 처음 0419 로 올렸으나(#526) 같은 날 다른 작업(Stop 훅 정리 · #525)이 0419 를 먼저 써서 develop 과 작업표가 충돌했다. 내용은 그대로 두고 번호만 0420 으로 옮긴다.
