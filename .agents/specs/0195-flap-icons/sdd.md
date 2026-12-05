# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 시안 SVG 를 icon.svg 로 · 180 · 192 · 512 · maskable 512 PNG 로 굽기
- manifest 색 · 이름을 아이콘에 맞춤
- old-name.test.ts 로 잔존 검사 · 걸린 곳 수정

## 파일 계획
- apps/web/src/app/icon.svg · apps/web/src/app/apple-icon.png
- apps/web/public/icons/icon-192.png · icon-512.png · icon-maskable-512.png
- apps/web/src/app/manifest.ts (색 · 이름이 아이콘과 맞지 않으면)
- apps/web/src/shared/old-name.test.ts (Tripfx 잔존 검사)
- 검사에 걸린 사이트 이름 Tripfx 를 고치는 파일 (그때 계획 밖 변경 이유에 적음)
- .agents/specs/0195-flap-icons/** · .agents/orchestration/TASKS.md

## 위험
- 검사 범위가 넓으면 지난 기록까지 걸림: 빼는 목록을 이유와 함께 둠

## 검증 계획
- 단위 테스트 · 미리보기 확인

## 계획과 달라진 점
- apps/api/src/features/geo/ask.ts: 옛 이름 검사에 걸린 주석 한 줄 수정
