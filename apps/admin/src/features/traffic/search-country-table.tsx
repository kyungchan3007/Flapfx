// 검색에서 고른 나라 표 (작업 0566) — 그리기만 (계산은 search-country-view) · 자료가 없으면 "자료 없음"
import type { Ga4Report } from "@hav/shared/ga4";
import { Panel, Stamp } from "@/shared/ui/panel/panel";
import { searchCountryViews } from "./search-country-view";

export function SearchCountryTable({ report }: { report: Ga4Report }) {
  const rows = searchCountryViews(report.searchCountries);
  if (!rows?.length)
    return (
      <Panel id="traffic-search-countries-none" title="검색에서 고른 나라" meta={<Stamp>최근 28일</Stamp>}>
        <p data-testid="traffic-search-countries-empty" className="adm-empty">
          자료 없음 · GA4 에 맞춤 측정기준을 등록한 뒤 다음 수집(매일 04:50)부터 들어옵니다
        </p>
      </Panel>
    );
  return (
    <Panel id="traffic-search-countries" testId="traffic-search-countries" title="검색에서 고른 나라" meta={<Stamp>최근 28일 · 많이 고른 순</Stamp>}>
      <div className="adm-tw">
        <table>
          <thead>
            <tr>
              <th>나라</th>
              <th className="n">고른 횟수</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.code} data-testid="traffic-search-country-row">
                <td data-col="country">{r.name}</td>
                <td data-col="count" className="n">
                  {r.countText}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
