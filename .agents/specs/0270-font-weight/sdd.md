# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 단계별 커밋: 500 → 400(그래프 눈금 · 월 글자 · 눈금 숫자) · Pretendard 600 → 800 · 800 · 900 → 700(font-extrabold · font-black → font-bold)
- Pretendard 를 쓰는 줄과 글자판은 제외
- 로컬 빌드로 전후 화면 비교

## 파일 계획
- packages/ui/src/** (부품 · tokens.css)
- apps/web/src/shared/**
- apps/web/src/features/{home,currencies,travel-price,import-calc,intro,about}/**
- apps/web/src/app/globals.css
- apps/web/e2e/** · apps/web/src/**/*.test.ts(x) · packages/ui/src/**/*.test.ts(x) (test)
- .agents/specs/0270-font-weight/** · .agents/orchestration/TASKS.md

## 위험
- 합성 굵게로 그리던 곳의 글자 폭 · 줄바꿈 변화

## 검증 계획
- 굵기 값을 고정한 테스트 맞춤 · @design 깨짐 개수 보고
- CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- Pretendard 는 800 한 가지만 받아 600 요청 한 곳을 800 으로 맞춤
- 달 설명 font-medium 도 font-normal 로
- 0270 번호는 취소된 다른 작업(e2e 를 미리보기 주소로)에 먼저 썼다가 이 작업에 다시 씀
