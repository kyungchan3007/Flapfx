# Plan — 작업 0411 (Quick · 패치(버그) · 이슈 #489)

> 원문: [request.md](request.md)

## 무엇을
어드민 휴대폰 상단 메뉴가 글꼴을 받을 때 밀리는 것을 리눅스에서도 0.25px 안으로. 배치는 그대로(사용자 결정) · 허용 오차는 넓히지 않음.

## 방법
1. test: 리눅스에서 대체 글꼴 · 실제 글꼴 글자 폭을 잼. 어드민 e2e 워크플로(admin-e2e.yml)를 이 브랜치에서 `gh workflow run --ref admin-0411-nav-font` 로 돌려 측정 결과를 로그로 받음(측정용 임시 spec 은 커밋 후 끝나면 지움). 리눅스에서 한글을 실제로 그리는 시스템 글꼴 이름부터 확인.
2. builder: 잰 값으로 리눅스 대체 면(이름 · local() · size-adjust)을 맞춤. 맥 값 · 최종 모양은 그대로.
3. test: 같은 워크플로로 company-nav 전체 통과 확인(:279 · :299 · :315 · 글꼴 지연).

## 파일 계획
- apps/admin/src/app/globals.css (대체 글꼴 면)
- apps/admin/e2e/** (측정 · 필요하면 검사)
- .agents/specs/0411-nav-font/** · .agents/orchestration/TASKS.md

## 완료 기준
- [ ] develop PR 최신 커밋 gate PASS
- [ ] 이 브랜치에서 돌린 어드민 e2e(리눅스) company-nav 통과

## 브랜치 이름
- `admin/0411-…` 은 만들 수 없음: 어드민 배포 브랜치 `admin` 이 있어 git 이 `admin/` 아래 이름을 막음. 앞에 admin 을 붙이는 뜻대로 `admin-NNNN-이름` 으로 씀.
