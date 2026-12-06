# PRD: 무엇을 · 왜

## 문제
- builder 는 OpenRig 기본 implementer spec 을 그대로 씀 · 서브에이전트 칸(`subagents: []`)이 비어 있음
- 큰 작업에서 찾기 · 읽기를 서브에이전트에 맡기는 기준이 어디에도 명시되지 않음
- 기본 spec 은 npm 설치 폴더에 있어 직접 고치면 OpenRig 업데이트 때 사라짐

## 목표
- 저장소 안에 builder 전용 agent spec 을 두고 서브에이전트(코드 찾기)를 명시 (사용자 결정)
- OpenRig 의 shared(skills · 플러그인 · 설정)는 imports 로 가져와 업데이트를 그대로 받음 (사용자 결정: imports 방식)
- git 에 PC 경로를 올리지 않음: spec 은 템플릿(NPM_ROOT 자리 표시) · 실제 파일은 로컬에서 만들고 git 에서 뺌
- team.md builder 절에 서브에이전트 쓰는 기준 한 줄

## 하지 않음
- 다른 자리(lead · test · geo · data)의 spec 변경
- 구현을 서브에이전트에 맡기는 것 (구현 · 커밋은 builder 직접)

## 애매한 곳
- OpenRig 규칙: 가져온 spec 은 다시 가져올 수 없음 → implementer 를 통째로 가져오지 못함 · 역할 안내(role.md)만 복사 (가정: 역할 안내 업데이트는 직접 옮김)

## 완료 기준
- [ ] `rig agent validate` 로 builder spec 통과
- [ ] git 에 올라간 rigs/ 파일에 PC 경로 없음
- [ ] PR 최신 커밋 gate 통과
