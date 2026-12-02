// 도착지 줄 링크의 접근 이름 (작업 0432) — 카드가 알약으로 접힌 동안은 줄 안 글자가 보이지 않아(visibility: hidden) 낭독기에 이름 없는 링크가 됨
//   그래서 끝 상태 값으로 이름을 만들어 줌: 국기 · 도시 · 통화 · 금액(rateText) · 신호 글(pinText, 없으면 note) — 값이 없는 부분은 생략 (숫자를 지어내지 않음)
//   예: "일본 국기 도쿄 엔 100 824원 하위 0% · 낮음"
import type { DestinationRowData } from "../common/destinations";

export function rowLinkLabel(row: Pick<DestinationRowData, "flagLabel" | "city" | "currencyLabel" | "rateText" | "pinText" | "note">): string {
  return [row.flagLabel, row.city, row.currencyLabel, row.rateText, row.pinText ?? row.note]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" ");
}
