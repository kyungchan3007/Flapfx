// 도착지 줄 링크의 접근 이름 (작업 0432) — 카드가 알약으로 접힌 동안은 줄 안 글자가 보이지 않아(visibility: hidden) 낭독기에 이름 없는 링크가 됨
//   그래서 끝 상태 값으로 이름을 만들어 줌 · 보이는 글(도시 · 통화 · 금액 · 신호 글) 먼저, 국기의 나라 이름은 뒤에 (작업 0471) · 값이 없는 부분은 생략 (숫자를 지어내지 않음)
//   예: "도쿄 엔 100 824원 하위 0% · 낮음 · 일본"
import { spokenName } from "@hav/ui/lib/text/spoken-name";
import type { DestinationRowData } from "../common/destinations";

export function rowLinkLabel(row: Pick<DestinationRowData, "flagLabel" | "city" | "currencyLabel" | "rateText" | "pinText" | "note">): string {
  const country = row.flagLabel.replace(/ ?국기$/, "");
  return spokenName([row.city, row.currencyLabel, row.rateText, row.pinText ?? row.note], country === row.city ? null : country);
}
