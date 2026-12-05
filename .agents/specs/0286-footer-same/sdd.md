# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 수집 코드 · docs/domain 과 사실 대조 뒤 바닥 띠 문구 · 링크 수정
- 소개 물가 · 환율 항목에 지표 코드와 예비 출처 문장 추가(이미 있으면 그대로)

## 파일 계획
- apps/web/src/features/{travel-price,import-calc,currencies,about}/**
- apps/web/src/shared/** · packages/ui/src/** (바닥 띠 부품)
- apps/web/e2e/** · **/*.test.ts(x) (test)
- .agents/specs/0286-footer-same/** · .agents/orchestration/TASKS.md

## 위험
- 메타 · 구조화 자료에 같은 문구가 남아 화면과 어긋날 가능성

## 검증 계획
- 소개 본문 단위 테스트를 새 문구로
- 새 e2e footer-same: 여섯 곳 링크 같은 주소(/about) · 같은 모양 · 지표 코드와 Frankfurter 가 바닥 띠에서 빠지고 소개에 적힘 · 출처 문장 그대로 · 가로 넘침 없음

## 계획과 달라진 점
- packages/shared/src/domain/currency.ts 수정: 통화 바닥 띠 출처 문장(SOURCE_NOTE)이 여기 있어 예비 출처 표기를 뺌
