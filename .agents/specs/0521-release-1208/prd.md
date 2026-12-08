# PRD: 운영 반영 2026-12-08 (1) 준비 (작업 0521 · Quick)

> 요구 충족 판정 기준은 이 문서의 완료 기준이다

## 문제
- team.md "main 반영"은 develop 을 통째로 release 로 떼어 내는 방식인데, main 이 아직 develop 에 합쳐진 적이 없음 (지난 반영은 골라 올리기라 main 에만 108 커밋)
- #700(0516) · #701(0517)은 화면이 바뀌었는데 변경 기록(changeset)이 없어 운영 버전에 안 잡힘
- 쌓인 변경 기록으로 운영 버전을 올린 커밋이 develop 에 있어야 release 로 떼어 낼 수 있음

## 목표
- main 을 develop 에 한 번 합쳐 갈라진 기록을 정리 (내용은 develop 그대로)
- #700 · #701 에 web patch 변경 기록을 더하고 `npm run release:version` 으로 버전을 올림
- 이 PR 이 develop 에 머지되면 그 시점으로 release:cut → main 반영 PR

## 비목표
- 코드 변경 · 어드민 반영 (admin 브랜치는 따로)
- 0511 359px 빈틈 · 0517 USD 단위 글 (사용자 답 대기 · 이번 반영을 막지 않음 · 사용자 확인)

## 애매한 곳
- main 에만 있는 변경이 있는지 (확인됨: 파일 단위로 main 판이 develop 기록에 있었는지 봄 · 다른 것은 scope-check.mjs 하나 · develop 이 일부러 바꾼 옛 판 · main 에만 있는 파일은 develop 이 지운 어드민 e2e 등)
- #700 · #701 변경 기록 등급 (확인됨: 사용자 web patch)

## 완료 기준
- [ ] PR 최신 커밋 CI gate COMPLETED + SUCCESS
- [ ] origin/main 이 develop 의 조상 (merge-base --is-ancestor)
- [ ] 합침 커밋이 develop 의 파일을 하나도 바꾸지 않음 (첫 부모와 diff 비어 있음)
- [ ] 변경 기록 둘 더함 · release:version 뒤 .changeset 에 쌓인 기록 없음 · web 버전 · CHANGELOG 갱신
- [ ] develop 머지는 merge 커밋으로 (rebase 머지는 합침 커밋을 없앰)
