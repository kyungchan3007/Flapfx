# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 원인 1(basics): 기대만 어긋남 · 0403 뒤 작업실 메뉴는 owner 에게만 보임 → owner 세션으로 엶
- 원인 2(company-nav): 실제 흔들림 · 휴대폰 상단 띠가 space-between 이라 글꼴 교체 때 메뉴가 밀림
- 고침
  - 최종 모양은 그대로 · Next 자동 대체 글꼴 대신 실제 글꼴 폭에 맞춘 대체 면(라틴 · 한글 맥 · 한글 리눅스)
  - 자리 비교를 항목마다 최대 − 최소 ≤ 0.25px 로(더 엄격)
  - 글꼴 지연 검사 추가

## 파일 계획
- apps/admin/e2e/{basics,company-nav}.spec.ts
- apps/admin/src/** · apps/admin/worker/** (원인이 화면이면)
- .agents/specs/0408-admin-e2e-fix/** · .agents/orchestration/TASKS.md

## 위험
- 리눅스 한글 대체 값은 추정 · CI 결과로 확인 필요
- owner 상단 띠 로고가 좁은 폭에서 여러 줄로 접히는 기존 모습은 범위 밖

## 검증 계획
- 두 실패 로컬 재현 · 고친 spec 로컬 확인
- PR CI gate

## 계획과 달라진 점
- apps/admin/src/app/{globals.css,layout.tsx}: 원인이 글꼴 교체라 대체 글꼴을 여기서 정함
- 로고 폭 고정 · 메뉴 왼쪽 정렬 안은 최종 모양이 바뀌어 되돌림
