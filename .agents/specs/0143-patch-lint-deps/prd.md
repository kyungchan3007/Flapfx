# PRD: 무엇을 · 왜

## 문제
- 보안 점검 이슈 #143: `npm audit` moderate 12개
- 원인 1: `@typescript-eslint/typescript-estree` 가 쓰는 `minimatch@10.2.6` (서비스 거부 · 11.0.1 에서 수정)
- 원인 2: `drizzle-kit` → `@esbuild-kit/core-utils` 가 쓰는 `esbuild@0.18.20` (개발 서버 요청 취약점 · 0.25 에서 수정)

## 목표
- 사용자 결정: 작업 시작 지시 · 열린 보안 점검 이슈부터 처리
- 루트 `overrides` 로 두 곳만 수정 버전으로 덮어씀 (`minimatch ^11.0.1` · `esbuild ^0.25.4`)

## 비목표
- `npm audit fix` 제안(`eslint-config-next` · `drizzle-kit` 메이저 하향)

## 애매한 곳
- 바뀌는 패키지가 모두 개발 도구라 사이트 · API 동작 영향 없음 (`npm ls` 로 확인)
- package-lock.json 은 보호 파일 · 사람 승인(`harness-approved`) 필요

## 완료 기준
- `npm audit` 취약점 0
- `npm ls` invalid 없음 · 린트 통과 · `drizzle-kit generate` 정상
- bash .agents/checks.sh PASS (보호 파일 승인 뒤)
