# PRD: 무엇을 · 왜

> 원문(request.md · 로컬 전용)을 옮긴 파생 문서

## 문제
- 공개 저장소에 request.md 의 사용자 원문이 그대로 보임
- 코드 주석 · 테스트 주석 · 작업 문서에도 사용자 말 따옴표 인용이 남아 있음

## 목표
- request.md 는 로컬 개발용 · git 에서 빠짐(.gitignore · 추적 해제)
- gate · 작업 폴더 도구가 request.md 없이 동작
- 규칙 문서(AGENTS.md · orchestration · HANDOFF.md)가 새 방식을 설명
- 추적 파일의 사용자 말 인용을 사실 서술("사용자 결정")로 바꿈
- 어드민 설명 글이 새 방식을 설명 (어드민 PR 따로)

## 비목표
- git 역사 다시 쓰기 · 강제 푸시
- 사용자 말이 아닌 따옴표(화면 문구 · 기대값 · 시안 이름)는 그대로

## 애매한 곳
- 템플릿(_template · _template-full)의 request.md: 남김 (가정: 빈 틀이라 사용자 말 없음 · new-spec 이 복사해 씀 · .gitignore 예외 줄)
- 어드민 변경: admin-0482 브랜치로 따로 PR (가정: 어드민 브랜치 규칙)

## 완료 기준
- [ ] PR 최신 커밋 gate 통과 (harness-approved 라벨 뒤)
- [ ] git ls-files 에 작업 request.md 없음 (템플릿 둘만)
- [ ] 로컬 request.md 없이 spec 검사 통과
- [ ] 추적 파일에 사용자 말 인용 없음
