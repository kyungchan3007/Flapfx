# Plan — 작업 0411 (Quick · 패치(버그) · 이슈 #489)

> 작업 의도: [prd.md](prd.md) · [sdd.md](sdd.md)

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

## 원인 (리눅스 측정 · run 46346826658 · 46348696436)
- CI 리눅스에는 한글 글꼴이 하나도 없고 Arial 도 없음. 글꼴을 받기 전 한글은 빈 네모 · 라틴은 DejaVu Sans 로 그려져 폭이 달랐음. 맥 값 · Noto 면은 쓰이지 않았음.
- 대체 폭을 맞춘 뒤에도 글꼴이 도착하는 순간 약 55ms 과도가 있었음: Plex 라틴 조각이 먼저 와서 한글 빈 네모를 Plex 의 좁은 빈 네모로 그림.

## 고친 방법
- 라틴 대체 면에 Liberation Sans 별칭(Arial 과 같은 폭) 추가 · 맥 값 그대로.
- 한글 빈 네모용 면(DejaVu Sans · 148.7% · 한글 unicode-range)을 글꼴 목록 맨 앞에 둠: 한글 글리프가 아직 없는 동안의 빈 네모를 Plex 한글 폭으로 그림 · 라틴은 범위 밖이라 Plex 그대로.
- 배치 · 최종 모양 · 허용 오차 0.25px 그대로.

## 확인
- 리눅스(admin-e2e.yml 을 이 브랜치에서 실행) run 46349870978: 어드민 e2e 310 통과 · 실패 0(글꼴 지연 2건 포함). 회사 첫 링크 x 167.7 → 167.78.
- 맥: 상단 띠 320 · 390 · 820 × 회사 · owner develop 과 같음.

## 허점
- 실제 한글 글꼴이 있는 리눅스 기기(Noto 등)의 값은 CI 에서 잴 수 없음(Noto 면은 추정).
- 어드민 e2e 는 main PR 에서 빠져(0409) develop PR gate 로는 못 봄 · 이 브랜치에서 workflow 를 직접 돌려 확인함.
