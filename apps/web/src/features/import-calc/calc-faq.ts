// 직구 세금 자주 묻는 질문 (작업 0620) — 순수 함수 · 화면과 구조화 자료(FAQPage)가 같이 씀
// 받은 자료가 아닌 규칙이라 환율을 못 받아도 그대로 · 한도 금액은 shared/customs/rules.ts · 문장 근거는 docs/domain/import-calc.md
import { DUTY_FREE_USD } from "@/shared/customs/rules";

export function calcFaq(): { q: string; a: string; open: boolean }[] {
  const { "us-list": us, other } = DUTY_FREE_USD;
  return [
    { q: "해외직구 면세 한도는 얼마인가요?", a: `미국에서 목록통관으로 들어오는 물건은 물품가격 ${us}달러까지 면세입니다. 다른 나라는 ${other}달러까지입니다. 미국 물건도 일반 수입신고를 하면 ${other}달러까지입니다. 물품가격에는 현지 세금과 현지 배송비가 들어갑니다.` },
    { q: "과세환율과 매매기준율은 무엇이 다른가요?", a: "과세환율은 관세청이 주마다 정하며 세금을 계산할 때 씁니다. 매매기준율은 은행이 외화를 사고팔 때 기준으로 삼는 환율입니다. 두 값은 서로 다를 수 있습니다." },
    { q: "같은 날 여러 개 사면 세금이 합쳐지나요?", a: "같은 판매자에게 같은 날 산 물건을 나눠 들여오거나 한 운송장으로 들여온 물건을 나눠 신고하면, 값을 합쳐 한도를 넘는지 봅니다. 위 계산기에서 물건을 더해 확인할 수 있습니다." },
  ].map((it, i) => ({ ...it, open: i < 2 }));
}
