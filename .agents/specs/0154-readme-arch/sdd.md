# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- SVG 로 그림을 그려 PNG 로 내보내고 README 에 상대 경로로 연결
- 검토 기록이 있는 결정만 비교 항목으로 정리

## 파일 계획
- README.md
- docs/images/architecture.png
- docs/images/geo-flow.png
- docs/images/src/**
- .agents/specs/0154-readme-arch/**

## 위험
- 그림과 실제 구조가 시간이 지나며 어긋남

## 검증 계획
- README 에서 그림 표시 확인 · bash .agents/checks.sh

## 계획과 달라진 점
- AI 답변 측정 비용 문단 삭제 (사용자 결정)
