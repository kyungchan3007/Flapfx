# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- package.json overrides 추가 뒤 `npm update <패키지>` 로 잠금 파일 갱신
- `esbuild ^0.25.4` 는 drizzle-kit 자체가 쓰는 범위와 동일

## 파일 계획
- package.json
- package-lock.json
- .agents/specs/0143-patch-lint-deps/**

## 위험
- 잠금 파일 항목을 손으로 지우면 필요한 패키지까지 빠짐 (`typescript-estree` 미설치 발생)
- 앱 예약 작업은 `npm audit fix` 만 시도해 이 방법을 찾지 못함

## 검증 계획
- `npm audit` · `npm ls` · 린트 · `drizzle-kit generate`
- 게이트 (승인 뒤)

## 계획과 달라진 점
- 잠금 파일 손 수정 대신 `npm update` 로 재정렬
