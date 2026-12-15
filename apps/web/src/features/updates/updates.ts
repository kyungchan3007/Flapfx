// 업데이트 내역 목록 (작업 0575) — 화면에서 바뀐 것만 날짜순으로 · 최근이 위 · 페이지는 이 목록을 읽어 그리기만 함
export const UPDATE_KINDS = ["새 페이지", "새 기능", "개선", "수정"] as const;
export type UpdateKind = (typeof UPDATE_KINDS)[number];
export type UpdateItem = { kind: UpdateKind; text: string };
/** date 는 "12월 15일" 처럼 화면에 그대로 쓰는 글 */
export type UpdateDay = { date: string; items: UpdateItem[] };

export const UPDATES: UpdateDay[] = [
  {
    date: "12월 15일",
    items: [
      { kind: "개선", text: "직구 계산기 결과에 면세 한도까지 남은 금액과 다음에 볼 링크를 더했습니다" },
      { kind: "수정", text: "아주 큰 금액에서 합계 숫자 끝이 잘리던 문제를 고쳤습니다" },
    ],
  },
  {
    date: "12월 14일",
    items: [
      { kind: "새 페이지", text: "예산 50만 · 100만 · 200만 · 300만 원으로 갈 수 있는 여행지 페이지" },
    ],
  },
  {
    date: "12월 12일",
    items: [
      { kind: "개선", text: "홈 첫 화면 제목과 설명을 정리했습니다" },
    ],
  },
  {
    date: "12월 11일",
    items: [
      { kind: "새 기능", text: "항공권 · 예산 여행지에 후쿠오카 · 홍콩 · 타이베이 · 상하이를 더했습니다 (파리 · 쿠알라룸푸르 제외)" },
      { kind: "개선", text: "홈 추천 도시를 타이베이 · 나트랑으로 바꿨습니다" },
      { kind: "수정", text: "예산 여행지에 대만이 나오지 않던 문제를 고쳤습니다" },
    ],
  },
  {
    date: "12월 10일",
    items: [
      { kind: "새 페이지", text: "예산으로 갈 수 있는 여행지 순위" },
      { kind: "새 기능", text: "달러 환율과 함께 보는 경제 지표" },
      { kind: "새 기능", text: "대만 물가 수준 추가" },
      { kind: "개선", text: "다른 나라 통화 둘러보기 표가 늘 보이도록 했습니다" },
    ],
  },
  {
    date: "12월 9일",
    items: [
      { kind: "새 기능", text: "베트남 동 · 필리핀 페소 · 대만 달러 환율 추가" },
    ],
  },
  {
    date: "12월 8일",
    items: [
      { kind: "개선", text: "휴대폰에서 항공권 · 환율 그래프를 보기 쉽게 정리했습니다" },
      { kind: "수정", text: "접는 폰처럼 아주 좁은 화면에서 내용이 넘치던 문제를 고쳤습니다" },
    ],
  },
  {
    date: "12월 6일",
    items: [
      { kind: "새 기능", text: "모든 페이지에 맨 위로 가는 버튼" },
      { kind: "개선", text: "통화 상세에서 다른 통화를 고르는 창과 검색창을 바꿨습니다" },
      { kind: "개선", text: "홈 국제항공료 막대 · 휴대폰 화면 글을 정리했습니다" },
    ],
  },
  {
    date: "12월 5일",
    items: [
      { kind: "새 페이지", text: "통화별 여행 물가" },
    ],
  },
  {
    date: "12월 4일",
    items: [
      { kind: "수정", text: "동남아 일부 도시의 항공권 가격이 비어 있던 문제를 고쳤습니다" },
      { kind: "개선", text: "화면 낭독기 · 키보드로 쓰기 편하게 다듬었습니다" },
    ],
  },
  {
    date: "12월 3일",
    items: [
      { kind: "새 기능", text: "12월 동남아 추천 · 동남아 8곳 항공권 가격 · 출발일 달력의 가장 싼 날 3일" },
    ],
  },
];
