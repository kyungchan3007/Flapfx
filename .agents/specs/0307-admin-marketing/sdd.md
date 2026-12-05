# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- page.tsx 가 빌드 때 docs/marketing 을 읽고 검색 막음
- lib/drafts.ts 가 문구.md 를 나눔
- 어드민 메뉴에 알리기 추가(단축키 4) · 아이콘 추가
- 워커 host · routes 와 wrangler.jsonc run_worker_first 에 /marketing

## 파일 계획
- apps/web/src/app/marketing/page.tsx (새)
- apps/web/src/features/marketing/** (새 · 화면 · lib/drafts.ts)
- apps/web/src/shared/admin-nav.tsx
- packages/ui/src/components/admin/icons.tsx · admin-shell.tsx
- apps/web/worker/host.ts · routes.ts · host.test.ts · apps/web/wrangler.jsonc(보호)
- 테스트: features/marketing/lib/drafts.test.ts · apps/web/e2e/admin.spec.ts · .agents/e2e-map.json
- .agents/specs/0307-admin-marketing/**

## 위험
- wrangler.jsonc 는 보호 파일: 사람 승인 필요

## 검증 계획
- drafts 단위 테스트 · admin.spec e2e
- CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- 기록 없음
