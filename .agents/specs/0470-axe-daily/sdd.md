# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `@axe-core/playwright` 를 apps/web devDependencies 에
- e2e-responsive 에 axe spec: reduced motion · 인트로 끔 · 결과 JSON 은 `test-results/axe/*.json`
- 리포트 스크립트가 결과 JSON 옆 폴더를 읽음 → 워크플로 · playwright 설정 그대로
- axe 칸도 점검 통과 · 실패 수에 포함 · 페이지를 못 열면 실패 목록

## 파일 계획
- apps/web/package.json
- package-lock.json
- apps/web/e2e-responsive/**
- apps/web/playwright*.ts
- .agents/scripts/responsive-report.mjs
- .agents/scripts/responsive-report*.test.mjs
- .github/workflows/responsive.yml
- .agents/specs/0470-axe-daily/**
- .agents/orchestration/TASKS.md

## 위험
- 보호 파일(lock · 리포트 스크립트 · 그 테스트) 변경으로 사람 라벨 필요
- lockfile 에서 axe-core 패치 버전이 같이 오름 (새 패키지 요구)

## 검증 계획
- 리포트 스크립트 단위 네 경우
- develop 미리보기로 axe spec 14칸 실행

## 계획과 달라진 점
- 리포트 테스트도 .agents/scripts 보호 경로임을 test 가 발견 · 보호 목록에 추가
- 첫 실행 결과: 이름 불일치 위반 4건(4페이지) · 다른 위반 없음 · 화면 수정은 다음 작업(0471)
