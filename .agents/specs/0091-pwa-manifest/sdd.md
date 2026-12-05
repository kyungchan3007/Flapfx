# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- Next 메타 파일: `manifest.ts` · `robots.ts` · `apple-icon.png`
- 아이콘: 기존 icon.svg 를 headless Chrome 으로 그린 PNG 192 · 512 · maskable 512 · apple 180 (새 그림 없음)
- maskable · apple 은 배경을 채우고 로고 80%
- `_headers` 로 manifest 응답 형식 지정 · layout 에 theme-color

## 파일 계획
- apps/web/src/app/manifest.ts
- apps/web/src/app/robots.ts
- apps/web/src/app/layout.tsx
- apps/web/src/app/apple-icon.png
- apps/web/public/icons/**
- apps/web/public/_headers
- .agents/specs/0091-pwa-manifest/**

## 위험
- 기록 없음

## 검증 계획
- 로컬 빌드 out 파일 · index.html 머리 링크 확인
- 운영 manifest 응답 머리글 확인
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 기록 없음
