# PRD: 무엇을 · 왜

## 문제
- 앱이 없어 게이트(typecheck · lint · test · build)가 실제로 돌지 않음 (이슈 #2)

## 목표
- Next.js 앱 뼈대 · 정적 내보내기(`out/`) · 게이트 스크립트 연결

## 비목표
- 아키텍처(폴더 구조) · 디자인 · 오픈 데이터 수집 (사용자 결정: 따로 논의)
- 스타일 도구 없음 (디자인 논의 전, 가정)

## 애매한 곳
- 머지 · CI 이벤트 처리 · 보호 파일 라벨은 에이전트 (사용자 결정)
- Next.js 16.4.3 · App Router · `src/app` · `@/*` · ESLint 기본 (가정)
- vitest · 테스트 파일 없음 (`--passWithNoTests`, 가정)
- 화면은 사이트 이름 + 만드는 중 안내 한 줄

## 완료 기준
- typecheck · lint · test · build 통과 · `out/index.html`
- 게이트 · CI 통과 · 머지
