# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 토큰 CSS · 대비 계산 테스트
- Base UI 부품 감싸기 · 진입점 분리 (barrel 지양)
- web 에 `transpilePackages: ["@hav/ui"]`
- `.claude/launch.json`: 미리보기 실행기가 Documents 권한이 없어 직접 띄운 서버에 붙음 (가정)

## 파일 계획
- packages/ui/**
- apps/web/**
- package.json
- package-lock.json
- .claude/launch.json
- docs/design.md
- HANDOFF.md

## 위험
- npm workspaces 설치 중 dependencies 누락 가능

## 검증 계획
- 대비 테스트 60개 · 일부러 미달 색을 넣어 실패 확인
- typecheck · lint · test · build
- 브라우저 확인 (오로라 · 글꼴 · 카드 · 밝은 섹션 · 탭 · 툴팁)
- `bash .agents/checks.sh` · CI

## 계획과 달라진 점
- 미리보기 실행기가 폴더를 읽지 못해 셸에서 서버를 직접 띄워 연결
