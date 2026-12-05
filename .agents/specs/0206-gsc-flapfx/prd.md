# PRD: 무엇을 · 왜

## 문제
- 매일 검색 노출 동기화(gsc-sync)가 지운 옛 주소 속성 `https://tripfx.pages.dev/` 을 봄
- 사용자가 Search Console 에 도메인 속성 `sc-domain:flapfx.com` 을 만들고 서비스 계정을 제한적 권한으로 추가함 (2026-11-18)

## 목표
- 동기화가 새 속성 `sc-domain:flapfx.com` 을 보게 변경
- 페이지 주소는 `https://flapfx.com/` · `https://www.flapfx.com/` 모두 경로로 줄임 · 옛 주소 · 다른 사이트는 버림

## 비목표
- 옛 속성 숫자 따로 보관

## 애매한 곳
- 동기화가 매번 표를 비우고 새로 넣어 옛 속성 숫자(11-03 ~ 11-14)는 사라짐 · 이미 #157 · 측정 문서에 기록돼 있어 보관하지 않음 (가정 · 전후 비교에서는 문서 값 표시)

## 완료 기준
- bash .agents/checks.sh PASS
- 테스트: flapfx.com · www 페이지는 경로로 · 옛 주소 · 다른 사이트 버림
- 머지 뒤 gsc-sync 를 손으로 한 번 돌려 HTTP 200
