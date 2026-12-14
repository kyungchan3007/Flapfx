// 오류 탭 내용 (작업 0520) — 그리기만 (계산은 errors-view) · 받는 중 · 받지 못함 · 오류 없음 · 표 세 개
import type { Fetched } from "@hav/shared/fetched";
import type { Ga4Report } from "@hav/shared/ga4";
import { Panel, Stamp } from "@/shared/ui/panel/panel";
import { errorsView } from "./errors-view";

function Notice({ id, testId, text }: { id: string; testId: string; text: string }) {
  return (
    <Panel id={id} title="브라우저 오류">
      <p data-testid={testId} className="adm-empty">
        {text}
      </p>
    </Panel>
  );
}

export function ErrorsBody({ report }: { report: Fetched<Ga4Report> | null }) {
  if (report === null) return <Notice id="errors-loading" testId="errors-loading" text="오류 값을 받는 중입니다" />;
  if (!report.ok) return <Notice id="errors-failed" testId="errors-failed" text={`오류 값을 받지 못했습니다 (${report.reason})`} />;
  const v = errorsView(report.data.errors);
  if (v.state === "missing") return <Notice id="errors-missing" testId="errors-missing" text="아직 받은 오류 값이 없습니다 · 다음 수집 매일 04:50" />;
  if (v.state === "none") return <Notice id="errors-empty" testId="errors-empty" text={`이 기간에 받은 브라우저 오류가 없습니다 (${v.period})`} />;
  return (
    <>
      <Panel id="errors-days" testId="errors-days" title="날짜별 오류" meta={<Stamp>최근 날부터 · {v.period}</Stamp>}>
        <div className="adm-tw">
          <table>
            <thead>
              <tr>
                <th>날짜</th>
                <th className="n">오류 수</th>
              </tr>
            </thead>
            <tbody>
              {v.days.map((d) => (
                <tr key={d.day} data-testid="errors-day-row">
                  <td data-col="day" className="mono">
                    {d.day}
                  </td>
                  <td data-col="count" className="n">
                    {d.countText}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <Panel id="errors-messages" testId="errors-messages" title="많이 난 문구" meta={<Stamp>기간 합 · 위 10개</Stamp>}>
        {v.messages === null ? (
          <p data-testid="errors-messages-unregistered" className="adm-empty">
            문구를 받지 못했습니다 · GA4 관리 화면에 이벤트 범위 맞춤 측정기준 description · error_kind 가 등록됐는지 확인하세요
          </p>
        ) : v.messages.length === 0 ? (
          <p data-testid="errors-messages-none" className="adm-empty">
            받은 문구가 없습니다 · 맞춤 측정기준 등록 전의 오류는 문구가 남지 않습니다
          </p>
        ) : (
          <div className="adm-tw">
            <table>
              <thead>
                <tr>
                  <th>종류</th>
                  <th>문구</th>
                  <th className="n">건수</th>
                </tr>
              </thead>
              <tbody>
                {v.messages.map((m) => (
                  <tr key={`${m.kind}/${m.text}`} data-testid="errors-message-row">
                    <td data-col="kind">{m.kindLabel}</td>
                    <td data-col="text" className="mono">
                      {m.text}
                    </td>
                    <td data-col="count" className="n">
                      {m.countText}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      <Panel id="errors-paths" testId="errors-paths" title="많이 난 경로" meta={<Stamp>기간 합 · 위 10개</Stamp>}>
        <div className="adm-tw">
          <table>
            <thead>
              <tr>
                <th>경로</th>
                <th className="n">건수</th>
              </tr>
            </thead>
            <tbody>
              {v.paths.map((p) => (
                <tr key={p.path} data-testid="errors-path-row">
                  <td data-col="path" className="mono">
                    {p.path}
                  </td>
                  <td data-col="count" className="n">
                    {p.countText}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
