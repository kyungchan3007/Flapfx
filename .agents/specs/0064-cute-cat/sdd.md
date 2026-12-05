# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `@hav/ui/three/ragdoll`: 가면 연하게 · 작게 · 큰 동공 · 반짝임 둘 · 웃거나 꾹꾹이할 때 ^ ^ 눈 · 볼터치 분홍
- money-cat: 진한 금색 금화 · 약한 빛남 · ₩ 진한 금 · 따뜻한 빛 하나 추가
- docs/design.md 갱신

## 파일 계획
- packages/ui/src/three/**
- docs/design.md

## 위험
- 기록 없음

## 검증 계획
- 실제 계산기 페이지를 찍는 스크립트로 표정 넷 확인
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 금화가 처음엔 연한 노랑으로 보여 빛남을 줄임 (세 번 조정)
- 어두운 /design 카드 대신 밝은 실제 페이지에서 찍도록 변경
