# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- currency-detail.tsx: 나라 물가 링크(p) 뒤 · FAQ 섹션 앞에 `<BrowseList />` (상세 부품이 /currencies · /currencies/[code] 모두에 쓰임)
- apps/web/src/app/currencies/page.tsx: 맨 아래 `<BrowseList />` 지움 (두 번 그리지 않게)
- browse-list.tsx: 머리 주석만 고침 (상세에서도 그림) · 동작 그대로
- 자료는 layout 의 BrowseLayout 컨텍스트 (통화를 바꿔도 그대로)

## 파일 계획
- builder: apps/web/src/features/currencies/detail/currency-detail.tsx · apps/web/src/app/currencies/page.tsx · apps/web/src/features/currencies/browse/browse-list.tsx · .changeset (@hav/web patch)
- test: storybook/web/stories/currencies/detail-marks.stories.tsx (상세에 표 없음 → 있음 · 순서) · apps/web/src/checks/pages-redesign.test.ts ("둘러보기" 상세에도) · apps/web/e2e/currency-list.ts 주석 · 통화 바꿔도 높이 그대로 확인 · 고칠 spec 이 있으면 맞춤
- lead: .agents/specs/0540-browse-always/**

## 계획 밖 변경 이유
- test: 스토리 도우미 storybook/web/stories/currencies/page.tsx 와 list 인자를 쓰던 스토리(search · switch · back-to-top) · 상세에도 표가 생겨 도우미 모양이 바뀜
- test: back-to-top 스토리에서 하단 띠 금액(.rt-amount)만 대비 검사에서 뺌 · 표로 페이지가 길어져 맨 위로 스토리가 띠 금액 위를 지나며 걸림 · 띠 대비는 고치지 않기로 한 0523 결정을 그 파일에서만 따름 (0523 의 자리 맞추기 방식은 이번엔 통하지 않아 지움) · 화면 변화 없음

## 위험
- 상세 페이지 길이가 늘어 스크롤 · 접힘 관련 검사(fold 스토리 · resp-audit) 영향 → test 확인
- 통화 전환 모션(currency-switch)이 끝 상태를 새로 불러온 화면과 비교 → 표도 포함되어 맞아야 함

## 검증 계획
- CI gate · test 스토리 · 고른 spec
