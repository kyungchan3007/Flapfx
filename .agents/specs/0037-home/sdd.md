# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 문장 · 숫자 만드는 순수 함수 (home 기능 폴더)
- motion 라이브러리 · useReducedMotion 으로 끝값 바로 표시
- page.tsx 가 빌드 때 API 결과를 받아 전달

## 파일 계획
- apps/web/src/features/home/**
- apps/web/src/app/page.tsx
- apps/web/src/app/layout.tsx
- apps/web/src/app/globals.css
- apps/web/package.json
- package-lock.json

## 위험
- 움직임 줄이기는 도구로 켜 볼 수 없어 코드로만 확인

## 검증 계획
- 순수 함수 테스트 5개 (신호별 문장 · 조사 · 예측 말 없음 · 백분위 · 엔 100 단위)
- build · HTML 값 확인 · 데스크톱 · 휴대폰 브라우저 확인
- `bash .agents/checks.sh` · CI

## 계획과 달라진 점
- 백분위 100% 문장을 "가장 낮음" 으로 · 휴대폰 낱말 중간 줄바꿈을 keep-all 로 수정 (화면 확인 중 발견)
