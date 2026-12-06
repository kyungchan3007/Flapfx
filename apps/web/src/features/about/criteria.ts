// 소개 기준 카드 8개 (작업 0170 · Figma 08 → 작업 0267: 글을 문장으로 다시 쓰고 항공료 지수 · 출발일 달력 두 칸을 더함 → 작업 0466: "누가 만드나요" 칸 삭제) — 글은 코드 · docs/domain 과 대조한 사실만 (자세한 규칙은 각 화면 · docs/domain) — 판정 설명은 사이트 신호 규칙(최근 90일 백분위 · SIG-05)
/** points = 카드마다 짧은 불릿(한 불릿 = 사실 하나) */
export type AboutCard = { id: string; title: string; points: readonly string[] };

export const ABOUT_CARDS: readonly AboutCard[] = [
  { id: "rate", title: "환율", points: ["한국수출입은행 매매기준율 · 평일 낮 12시에 받음", "못 받으면 13시 30분 · 15시에 다시 받음", "그래도 없으면 예비 출처(Frankfurter) 값"] },
  { id: "signal", title: "낮음 · 보통 · 높음 판정", points: ["최근 90일 중 오늘 환율의 위치로 판정", "낮은 쪽 30% 안이면 낮음 · 높은 쪽 30% 안이면 높음", "그 사이는 보통 · 앞으로를 예측하지 않음"] },
  { id: "prices", title: "여행 물가", points: ["세계은행 나라별 물가 수준 · 한국 = 100", "가계 소비 구매력평가(PA.NUS.PRVT.PP) ÷ 시장 환율(PA.NUS.FCRF)", "100보다 작으면 한국보다 물가가 낮음", "세계은행 자료에 없는 대만은 비교에서 뺌"] },
  { id: "air-index", title: "항공료 지수", points: ["통계청 국제항공료 · 해외단체여행비 지수 (2020년 = 100)", "실제 항공권 값이 아니라 달마다 오르내리는 정도"] },
  { id: "air-calendar", title: "항공권 출발일 달력", points: ["인천 출발 · 1주 뒤 돌아오는 왕복 최저가 · 출발일마다", "받은 날의 가격이라 결제 가격과 다를 수 있음"] },
  { id: "import", title: "직구 계산", points: ["면세 한도 · 미국 목록통관 200달러 · 그 밖 150달러", "관세청이 주마다 고시하는 과세환율로 원화 환산", "과세환율이 없으면 수출입은행 환율로 어림"] },
  { id: "visits", title: "방문 통계", points: ["쿠키를 쓰지 않음", "AI · 검색 봇 방문과 AI 서비스에서 넘어온 방문만 날짜별 횟수로 셈", "개인 정보는 저장하지 않음"] },
  { id: "sources", title: "자료 출처", points: ["환율 · 한국수출입은행 (예비 Frankfurter)", "물가 · 세계은행", "항공료 지수 · 통계청 KOSIS", "과세환율 · 관세청", "수입물가지수 · 한국은행 ECOS", "3D 모델 · Kenney (CC0)"] },
];

/** 카드가 올라오는 줄 번호 — 두 장씩 한 줄 */
export const fadeRow = (i: number) => Math.floor(i / 2);
