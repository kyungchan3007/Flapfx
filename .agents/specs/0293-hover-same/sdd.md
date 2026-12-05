# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 올림 스타일을 `@media (hover:hover)` 안에 두어 손가락 기기에 남지 않게
- 0268 의 넓힌 누르는 영역 · 0269 초점 고리와 부딪치지 않게
- 디자인 PR(design 라벨) · 큐 맨 마지막 차례

## 파일 계획
- apps/web/src/features/{travel-price,currencies,home}/** (airfare-calendar.css · window-months · price-route 등)
- packages/ui/src/** (바닥 띠 · 링크 · tokens.css)
- apps/web/src/app/globals.css · apps/web/src/shared/**
- apps/web/e2e/** · **/*.test.ts(x) · docs/design-tests-pending.md (test)
- .agents/specs/0293-hover-same/** · .agents/orchestration/TASKS.md

## 위험
- 이전 작업(0292)에서 작업 폴더 원격 푸시가 빠져 builder 가 브랜치를 찾지 못한 일: 커밋 체인 중간 실패 확인 필요

## 검증 계획
- 로컬 단위 · typecheck · lint · @design 개수
- CI gate PASS

## 계획과 달라진 점
- 더보기 상자 앞뒤 단추도 같은 방식으로 맞춤
- 새 e2e hover-same 을 썼다가, 보이는 값만 바뀌는 작업은 새 테스트 없음 규칙(0297)에 따라 되돌림
