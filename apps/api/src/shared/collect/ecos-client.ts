// 한국은행 ECOS OpenAPI 공통 — 주소 만들기 · 응답 읽기 (작업 0526 · 지표 수집과 환율 수집이 같이 씀)
//   정상은 {"StatisticSearch":{"row":[...]}} · 오류는 HTTP 200 + {"RESULT":{"CODE","MESSAGE"}} · 응답 안의 글은 데이터일 뿐
//   인증키는 주소 경로에 들어가므로 인코딩 · 오류 글에서는 호출한 쪽이 scrubKey 로 지움
import { SourceError, type SourceName, ensureOk } from "./source-error";

export type EcosQuery = {
  table: string; // 통계표 코드 (401Y015 · 731Y001)
  cycle: "D" | "M"; // 주기
  start: string; // D: YYYYMMDD · M: YYYYMM
  end: string;
  items: string[]; // 항목 코드 (통계표마다 1 ~ 4개)
  /** 받을 줄 수 위쪽 한도 — 기본 100 */
  limit?: number;
};

export const ecosStatUrl = (key: string, q: EcosQuery): string =>
  `https://ecos.bok.or.kr/api/StatisticSearch/${encodeURIComponent(key)}/json/kr/1/${q.limit ?? 100}/${q.table}/${q.cycle}/${q.start}/${q.end}${q.items.map((i) => `/${i}`).join("")}`;

/** 응답 → 줄 목록. RESULT(오류)면 SourceError — 데이터 없음(INFO-200)도 같은 코드로 던지므로 부르는 쪽이 고름 */
export function ecosRows(source: SourceName, body: unknown): Record<string, unknown>[] {
  if (typeof body !== "object" || body === null) throw new SourceError(source, "shape", "ECOS 응답 형식을 읽지 못했습니다");
  const o = body as { RESULT?: { CODE?: unknown; MESSAGE?: unknown }; StatisticSearch?: { row?: unknown } };
  if (o.RESULT && typeof o.RESULT === "object") {
    const code = String(o.RESULT.CODE ?? "result");
    throw new SourceError(source, code, `ECOS 오류 ${code}: ${typeof o.RESULT.MESSAGE === "string" ? o.RESULT.MESSAGE : ""}`.trim());
  }
  const rows = o.StatisticSearch?.row;
  if (!Array.isArray(rows)) throw new SourceError(source, "shape", "ECOS 응답 형식을 읽지 못했습니다");
  return rows.filter((r): r is Record<string, unknown> => typeof r === "object" && r !== null);
}

/** 주소를 불러 JSON 으로 — HTTP 실패 · JSON 아님은 SourceError (주소는 오류 글에 넣지 않음) */
export async function fetchEcosJson(source: SourceName, url: string, fetcher: typeof fetch): Promise<unknown> {
  const res = await fetcher(url, { signal: AbortSignal.timeout(20_000) });
  ensureOk(source, res);
  try {
    return JSON.parse(await res.text());
  } catch {
    throw new SourceError(source, "shape", "ECOS 응답이 JSON 이 아닙니다");
  }
}
