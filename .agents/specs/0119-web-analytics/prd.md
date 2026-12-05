# PRD: 무엇을 · 왜

## 문제
- AI 서비스 유입 · AI 봇 방문을 볼 방법이 없음 (이슈 #117 측정)

## 목표
- 사용자 결정: AI 방문 측정 도구 켜기 · 사용자가 Cloudflare 로그인
- Cloudflare Web Analytics 를 대시보드에서 켬 (2026-11-05) · 다음 배포부터 적용이라 이 PR 이 배포 겸함
- 소개 페이지에 방문 통계 사용 표기 · 측정 문서 갱신 · 저장소 링크를 새 이름으로

## 비목표
- 스크립트를 실행하지 않는 봇 측정 (잡히지 않음)
- AI Crawl Control (계정 메뉴에 없음 · zone 기능으로 보이며 pages.dev 는 zone 아님)

## 애매한 곳
- 쿠키 없음은 Cloudflare 안내 기준 (가정)

## 완료 기준
- bash .agents/checks.sh PASS
- 운영 HTML 에 Web Analytics 스크립트
