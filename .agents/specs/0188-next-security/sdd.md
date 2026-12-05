# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- apps/web/package.json 버전 변경 · 잠금 파일 갱신
- 사용자 결정: 바로 수정

## 파일 계획
- apps/web/package.json
- package-lock.json
- .agents/specs/0188-next-security/**

## 위험
- package-lock.json 은 보호 파일: 사람 승인 라벨이 있어야 게이트 통과
- 프레임워크 패치로 빌드 · 화면이 달라질 수 있음: e2e 까지 실행

## 검증 계획
- LOOP=full 로 빌드 · e2e
- npm audit 결과 확인

## 계획과 달라진 점
- package-lock.json 은 보호 파일이라 승인 라벨이 필요 (계획 밖 변경 이유에 기록)
