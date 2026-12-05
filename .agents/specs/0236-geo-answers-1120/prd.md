# PRD: 무엇을 · 왜

## 문제
- 2026-11-20 AI 답변 측정은 claude-desktop 이 했고 결과 파일이 로컬에만 있음

## 목표
- 받은 결과 파일을 내용 그대로 `apps/api/data/geo-answers/2026-11-20.json` 으로 옮겨 커밋 (0225 와 같은 방식)
- 머지 뒤 #157 바로잡는 댓글 · 일일 기록 한 줄

## 비목표
- 다시 측정하거나 값 고치기

## 애매한 곳
- 형식은 2026-11-19.json 과 같음 (확인됨: lead 가 키 구조 비교 · 24개 · found 0 · cited 0)
- 측정은 이 팀이 하지 않음: 받은 그대로 옮김

## 완료 기준
- bash .agents/checks.sh PASS
- PR 최신 커밋 CI gate SUCCESS
- 머지 뒤 #157 · 일일 기록 갱신
