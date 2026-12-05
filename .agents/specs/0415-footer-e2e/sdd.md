# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 원인: 한 테스트 안에서 15번 `goto` + `networkidle` 로 CI 30초 한계 초과 · contentinfo 는 정상
- 고침: 폭마다 테스트를 나눔(폭 하나 = 다섯 페이지)

## 파일 계획
- apps/web/e2e/footer-same.spec.ts
- .agents/specs/0415-footer-e2e/**

## 위험
- 한 테스트 안에서 `goto` 를 많이 도는 다른 검사도 CI 가 느려지면 같은 한계에 걸릴 수 있음

## 검증 계획
- 로컬 넓은 화면 · 휴대폰 실행 시간 확인
- PR CI gate

## 계획과 달라진 점
- 기록 없음
