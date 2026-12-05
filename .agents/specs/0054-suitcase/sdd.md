# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `stage`: 화면 밖 정지 · WebGL 없으면 빈 칸 · 움직임 줄이기면 한 번만 · 픽셀 밀도 최대 2 · 토큰 색
- `suitcase`: 표정 이름만 받음
- 앱 `features/log/mood.ts`: 기록 → 표정 (테스트)
- 지연 로드(next/dynamic)는 앱의 `shared/three-lazy.tsx` (디자인 시스템은 Next 를 모름)

## 파일 계획
- packages/ui/**
- apps/web/src/features/globe/**
- apps/web/src/features/home/**
- apps/web/src/features/log/**
- apps/web/src/shared/**
- apps/web/package.json
- package-lock.json
- docs/design.md

## 위험
- 캐릭터로 TBT 증가 (약 100ms)

## 검증 계획
- 표정 고르기 테스트 · 지구본 수학 테스트 이동 뒤 통과
- 로컬 기록 전송으로 표정 확인 · 휴대폰 폭
- Lighthouse 3번 중앙값 · `bash .agents/checks.sh`

## 계획과 달라진 점
- 휴대폰에서 캐릭터가 패널 뒤에 숨어 z-10 추가
- 작업 0048 의 성능 30점이 한 번 측정의 흔들림이라 3번 중앙값으로 고쳐 기록
