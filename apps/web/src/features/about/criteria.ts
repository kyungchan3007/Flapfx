// 소개 페이지 문구 원본 (작업 0609 · 이슈 #871) — 글은 코드 · docs/domain 과 대조한 사실만 (자세한 규칙은 각 화면 · docs/domain)
//   규칙 숫자(90일 · 30% · 면세 한도)는 화면에 따로 적지 않고 받은 규칙에서 문장으로 만듦 · 신호 규칙을 못 받으면 숫자 없는 문장 (지어내지 않음)
//   문장은 명사형 · 화면 파일(about-page.tsx)은 이 데이터를 그리기만 함
import type { SignalRule } from "@hav/shared/signal";

/** 직구 면세 한도(달러) — 라우트가 rules.ts 원본에서 넘김 */
export type DutyLimits = { usList: number; other: number };

export type AboutUse = { title: string; desc: string; cta: string; href: string };
export type AboutCardData = { title: string; desc: string; points: readonly string[] };
/** 판정 막대 — ratio 는 cheapAt · (expensiveAt − cheapAt) · (1 − expensiveAt) 를 퍼센트로 (합 100) · 규칙을 못 받으면 null */
export type AboutSource = { name: string; org: string };
export type AboutSignal = { title: string; desc: string; ratio: readonly [number, number, number] | null; columns: string; labels: readonly { name: string; note: string }[]; reading: string };

export type AboutCopy = {
  head: { lines: readonly [string, string]; lead: string; badges: readonly string[] };
  uses: readonly AboutUse[];
  signal: AboutSignal;
  cards: readonly AboutCardData[];
  notes: readonly string[];
  sources: readonly AboutSource[];
  privacy: readonly string[];
};

const pct = (x: number) => Math.round(x * 100);

/** 막대 비율 — 세 칸 합이 100 이 되게 가운데에서 맞춤 */
export function signalRatio(rule: SignalRule): readonly [number, number, number] {
  const lo = pct(rule.cheapAt);
  const hi = pct(1 - rule.expensiveAt);
  return [lo, 100 - lo - hi, hi];
}

export function aboutCopy(rule: SignalRule | null, duty: DutyLimits): AboutCopy {
  const ratio = rule ? signalRatio(rule) : null;
  const days = rule ? `${rule.windowDays}일` : "최근 기간";
  return {
    head: { lines: ["환전 · 직구 시점을", "숫자로 보는 곳"], lead: "공공 자료로 오늘 환율의 위치를 판단", badges: ["평일 낮 12시 갱신", "무료 · 가입 불필요", "쿠키 미사용"] },
    uses: [
      { title: "환전 시점", desc: `오늘 환율이 ${days} 중 어디인지`, cta: "오늘 환율 →", href: "/#today" },
      { title: "여행지 고르기", desc: "나라별 물가 · 예산에 맞는 곳", cta: "예산 여행지 →", href: "/budget" },
      { title: "직구 결제액", desc: "관세 · 부가세까지 더한 금액", cta: "직구 계산 →", href: "/calc" },
    ],
    signal: {
      title: "낮음 · 보통 · 높음",
      desc: rule ? `지난 ${days}과 비교한 오늘 환율` : "지난 기간과 비교한 오늘 환율",
      ratio,
      columns: (ratio ?? [1, 1, 1]).map((r) => `${r}fr`).join(" "),
      labels: ratio ? [{ name: "낮음", note: `싼 쪽 ${ratio[0]}%` }, { name: "보통", note: "중간" }, { name: "높음", note: `비싼 쪽 ${ratio[2]}%` }] : [{ name: "낮음", note: "싼 쪽" }, { name: "보통", note: "중간" }, { name: "높음", note: "비싼 쪽" }],
      reading: ratio ? `${days} 중 싼 쪽 ${ratio[0]}% 안이면 낮음, 비싼 쪽 ${ratio[2]}% 안이면 높음, 그 사이는 보통` : "기간 중 싼 쪽이면 낮음, 비싼 쪽이면 높음, 그 사이는 보통",
    },
    cards: [
      { title: "여행 물가", desc: "한국 = 100 기준 나라별 물가 수준", points: ["100 미만: 한국보다 저렴"] },
      { title: "직구 세금", desc: "면세 한도 넘으면 관세 · 부가세 계산", points: [`면세: 미국 ${duty.usList}달러 · 그 밖 ${duty.other}달러`, "원화 환산: 관세청 과세환율"] },
      { title: "항공료 지수", desc: "달마다 오르내린 정도 (2020년 = 100)", points: [] },
      { title: "항공권 달력", desc: "인천 출발 1주 왕복 · 날짜별 최저가", points: [] },
    ],
    notes: ["참고용 정보 제공", rule ? `지난 ${days} 기준 · 앞날 예측 제외` : "지난 기간 기준 · 앞날 예측 제외", "실시간 시세 미반영", "실제 결제 · 환전 금액과 차이 가능"],
    sources: [
      { name: "환율", org: "한국수출입은행 · 한국은행" },
      { name: "나라별 물가", org: "세계은행 · 대만은 IMF" },
      { name: "항공료 지수", org: "통계청" },
      { name: "과세환율", org: "관세청" },
      { name: "수입물가", org: "한국은행" },
      { name: "3D 모델", org: "Kenney (CC0)" },
    ],
    privacy: ["쿠키 미사용 · 개인 정보 미저장", "날짜별 방문 횟수만 집계"],
  };
}
