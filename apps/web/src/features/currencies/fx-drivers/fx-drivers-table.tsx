// 그래프의 값을 글로 — 화면에서만 숨김 · 낭독기는 읽음 (작업 0536)
import type { DriversView } from "./fx-drivers-view";

export function FxDriversTable({ table }: { table: DriversView["table"] }) {
  return (
    <div className="sr-only">
      <table>
        <caption>환율과 함께 보는 지표 월별 값</caption>
        <thead>
          <tr>
            {table.heads.map((head) => (
              <th key={head} scope="col">
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr key={row.month}>
              <th scope="row">{row.month}</th>
              {row.cells.map((cell, i) => (
                <td key={table.heads[i + 1]}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
