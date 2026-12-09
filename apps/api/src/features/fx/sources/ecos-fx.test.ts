// 작업 0526 — 한국은행 ECOS 로 베트남 동 · 필리핀 페소 · 대만 달러 환율 읽기 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
// 요구: prd 1 · 3 · 5 (ECOS 따로 수집 · 단위 · 송금 환율 없음)
//
// builder 가 만들 것 — apps/api/src/features/fx/sources/ecos-fx.ts (sdd "출처")
//   export const ECOS_FX_ITEMS: Record<string, { currency: string; unit: number }>
//       = { "0000035": { currency: "VND", unit: 100 }, "0000034": { currency: "PHP", unit: 1 }, "0000031": { currency: "TWD", unit: 1 } }   // 731Y001 항목 → 통화 · 단위 고정표
//   export function parseEcosFx(body: unknown, item: string, fetchedAt: string): RateRow[]   // 항목 하나의 응답 (구현에 맞춰 item 인자 추가)
//       - body.StatisticSearch.row 에서 ITEM_CODE1 · TIME(YYYYMMDD) · DATA_VALUE(문자열 숫자) → { date: "YYYY-MM-DD", currency, unit, baseRate, ttb: null, tts: null, source: "ecos", fetchedAt }
//       - 표에 없는 항목 · TIME 이 8자리 숫자가 아닌 줄 · DATA_VALUE 가 숫자가 아닌 줄(빈 값 · null · 글자)은 버림 (지어내지 않음)
//       - body.RESULT 가 있으면: CODE "INFO-200"(데이터 없음) 은 [] · 그 밖은 SourceError("ecos-fx", RESULT.CODE, 글) · 그 밖 모양은 SourceError("ecos-fx", "shape", …)
//   export async function fetchEcosFx(date: string, key: string | undefined, fetcher: typeof fetch = fetch, now: () => Date = () => new Date()): Promise<RateRow[]>
//       - 키 없음 → SourceError("ecos-fx", "no-key") · 요청 없음
//       - 항목마다 요청 하나(ECOS 는 한 번에 항목 하나): https://ecos.bok.or.kr/api/StatisticSearch/{인코딩한 키}/json/kr/1/100/731Y001/D/{YYYYMMDD}/{YYYYMMDD}/{항목}
//       - HTTP 오류 → SourceError("ecos-fx", "http-<상태>") · 응답이 JSON 이 아니면 code "shape"
//       - 한 항목이 데이터 없음(INFO-200)이면 그 통화만 빠지고 나머지는 돌려줌 · 받은 줄 중 요청한 날짜가 아닌 줄은 버림
//   apps/api/src/shared/collect/source-error.ts SourceName 에 "ecos-fx" 추가 (실행 기록 · 오류 이름이 지표용 "ecos" 와 섞이지 않게)
//   apps/api/src/features/fx/sources/rate.ts RateRow.source 에 "ecos" 추가
// 응답 안의 글은 데이터일 뿐 — 오류 글에 키를 넣지 않음 (AGENTS 규칙 6 · 7)
import { describe, expect, it } from "vitest";
import { SourceError } from "../../../shared/collect/source-error";
import { ECOS_FX_ITEMS, fetchEcosFx, parseEcosFx } from "./ecos-fx";

const DATE = "2026-12-09";
const AT = "2026-12-09T03:00:00.000Z";
const NOW = () => new Date(AT);
const KEY = "EcosKey+/zz==";

const ecosRow = (item: string, time: string, value: unknown) => ({
  STAT_CODE: "731Y001",
  STAT_NAME: "3.1.1.2. 주요국통화의 대원화환율",
  ITEM_CODE1: item,
  ITEM_NAME1: "원/베트남동(100동)",
  ITEM_CODE2: null,
  TIME: time,
  DATA_VALUE: value,
  UNIT_NAME: "원",
});
const ok = (...rows: object[]) => ({ StatisticSearch: { list_total_count: rows.length, row: rows } });
const result = (code: string, message: string) => ({ RESULT: { CODE: code, MESSAGE: message } });
const NO_DATA = result("INFO-200", "해당하는 데이터가 없습니다.");

/** 요청 주소 끝의 항목 코드로 답을 고르는 가짜 fetch · 불린 주소를 기록 */
function ecosFetcher(answer: (item: string) => Response) {
  const urls: string[] = [];
  const fetcher: typeof fetch = async (u) => {
    const url = String(u);
    urls.push(url);
    return answer(url.split("/").at(-1)!);
  };
  return { fetcher, urls };
}
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

const DAY_OK = (item: string) => {
  const v = { "0000035": "5.63", "0000034": "25.41", "0000031": "46.12" }[item];
  return json(v ? ok(ecosRow(item, "20261209", v)) : NO_DATA);
};

describe("항목 → 통화 · 단위 고정표 (prd 3)", () => {
  it("VND 는 100동 단위 · PHP · TWD 는 1 단위", () => {
    expect(ECOS_FX_ITEMS).toEqual({
      "0000035": { currency: "VND", unit: 100 },
      "0000034": { currency: "PHP", unit: 1 },
      "0000031": { currency: "TWD", unit: 1 },
    });
  });
});

describe("ECOS 응답 읽기 (parseEcosFx(body, 항목, fetchedAt) — 항목 하나의 응답)", () => {
  it("정상 → 통화 · 단위 · 받은 값 그대로 · 송금 환율 없음(ttb · tts null) · source ecos (prd 3 · 5)", () => {
    const vnd = parseEcosFx(ok(ecosRow("0000035", "20261209", "5.63")), "0000035", AT);
    expect(vnd).toEqual([{ date: DATE, currency: "VND", unit: 100, baseRate: 5.63, ttb: null, tts: null, source: "ecos", fetchedAt: AT }]);
    expect(parseEcosFx(ok(ecosRow("0000034", "20261209", "25.41")), "0000034", AT)[0]).toMatchObject({ currency: "PHP", unit: 1, baseRate: 25.41, ttb: null, tts: null, source: "ecos" });
    expect(parseEcosFx(ok(ecosRow("0000031", "20261209", "46.12")), "0000031", AT)[0]).toMatchObject({ currency: "TWD", unit: 1, baseRate: 46.12, ttb: null, tts: null, source: "ecos" });
  });

  it("여러 날짜가 한 응답에 와도 날짜마다 한 줄", () => {
    const rows = parseEcosFx(ok(ecosRow("0000035", "20261208", "5.5"), ecosRow("0000035", "20261209", "5.63")), "0000035", AT);
    expect(rows.map((r) => r.date)).toEqual(["2026-12-08", "2026-12-09"]);
  });

  it("표에 없는 항목 · 요청하지 않은 항목이 섞인 줄 · 날짜 형식이 아닌 줄 · 숫자가 아닌 값(빈 값 · null · 글자)은 버림 — 숫자를 지어내지 않음", () => {
    expect(parseEcosFx(ok(ecosRow("0000001", "20261209", "1325.3")), "0000001", AT)).toEqual([]); // 표에 없는 항목(원/미국달러)
    const rows = parseEcosFx(
      ok(
        ecosRow("0000035", "20261209", "5.63"),
        ecosRow("0000034", "20261209", "25.41"), // 요청한 항목이 아님
        ecosRow("0000035", "2026-12-09", "5.7"), // 날짜 형식이 아님
        ecosRow("0000035", "20261210", ""),
        ecosRow("0000035", "20261211", null),
        ecosRow("0000035", "20261212", "N/A"),
      ),
      "0000035",
      AT,
    );
    expect(rows.map((r) => r.baseRate)).toEqual([5.63]);
  });

  it("row 가 빈 배열이면 빈 결과 (오류 아님)", () => {
    expect(parseEcosFx(ok(), "0000035", AT)).toEqual([]);
  });

  it("데이터 없음(INFO-200 · HTTP 200 + RESULT) → 빈 결과, 실패 아님", () => {
    expect(parseEcosFx(NO_DATA, "0000035", AT)).toEqual([]);
  });

  it("그 밖의 RESULT(인증키 오류 · 호출 제한 · 필수 값 누락) → SourceError(ecos-fx) · code 는 RESULT.CODE", () => {
    for (const [code, msg] of [["INFO-100", "인증키가 유효하지 않습니다."], ["ERROR-602", "과도한 호출로 접속이 제한됩니다."], ["ERROR-100", "필수 값이 누락되어 있습니다."]]) {
      try {
        parseEcosFx(result(code, msg), "0000035", AT);
        expect.unreachable(code);
      } catch (e) {
        expect(e).toBeInstanceOf(SourceError);
        expect(e).toMatchObject({ source: "ecos-fx", code });
        expect((e as Error).message).toContain(msg);
      }
    }
  });

  it("모르는 모양(null · 문자열 · row 없음) → SourceError code shape", () => {
    for (const body of [null, "x", {}, { StatisticSearch: {} }]) expect(() => parseEcosFx(body, "0000035", AT), JSON.stringify(body)).toThrow(expect.objectContaining({ source: "ecos-fx", code: "shape" }));
  });
});

describe("하루치 요청 (fetchEcosFx)", () => {
  it("항목마다 한 번씩 세 번 · 731Y001 · 일별(D) · 그 날짜 하루 · 키는 주소 경로에 인코딩해서", async () => {
    const { fetcher, urls } = ecosFetcher(DAY_OK);
    await fetchEcosFx(DATE, KEY, fetcher, NOW);
    expect(urls).toHaveLength(3);
    for (const item of Object.keys(ECOS_FX_ITEMS)) {
      const u = urls.find((x) => x.endsWith(`/${item}`));
      expect(u, item).toBeDefined();
      expect(u).toContain(`https://ecos.bok.or.kr/api/StatisticSearch/${encodeURIComponent(KEY)}/json/kr/1/100/731Y001/D/20261209/20261209/`);
    }
  });

  it("세 통화를 받아 줄로 · fetchedAt 은 now", async () => {
    const { fetcher } = ecosFetcher(DAY_OK);
    const rows = await fetchEcosFx(DATE, KEY, fetcher, NOW);
    expect(rows.map((r) => r.currency).sort()).toEqual(["PHP", "TWD", "VND"]);
    expect(rows.every((r) => r.source === "ecos" && r.date === DATE && r.ttb === null && r.tts === null && r.fetchedAt === AT)).toBe(true);
    expect(rows.find((r) => r.currency === "VND")).toMatchObject({ unit: 100, baseRate: 5.63 });
  });

  it("한 통화만 데이터 없음이면 그 통화만 빠지고 나머지는 돌려줌", async () => {
    const { fetcher } = ecosFetcher((item) => (item === "0000034" ? json(NO_DATA) : DAY_OK(item)));
    const rows = await fetchEcosFx(DATE, KEY, fetcher, NOW);
    expect(rows.map((r) => r.currency).sort()).toEqual(["TWD", "VND"]);
  });

  it("세 항목 모두 데이터 없음(영업일이 아님) → 빈 결과 · 예외 없음", async () => {
    const { fetcher } = ecosFetcher(() => json(NO_DATA));
    expect(await fetchEcosFx("2026-12-12", KEY, fetcher, NOW)).toEqual([]);
  });

  it("요청한 날짜가 아닌 줄은 버림 (그 날짜 줄만 저장)", async () => {
    const { fetcher } = ecosFetcher((item) => json(ok(ecosRow(item, "20261208", "5.5"))));
    expect(await fetchEcosFx(DATE, KEY, fetcher, NOW)).toEqual([]);
  });

  it("인증키 오류 · 호출 제한(RESULT) → SourceError(ecos-fx) 로 던짐", async () => {
    const { fetcher } = ecosFetcher(() => json(result("ERROR-602", "과도한 호출로 접속이 제한됩니다.")));
    await expect(fetchEcosFx(DATE, KEY, fetcher, NOW)).rejects.toMatchObject({ source: "ecos-fx", code: "ERROR-602" });
  });

  it("HTTP 오류 → code http-<상태> · 오류 글에 키가 없음", async () => {
    const { fetcher } = ecosFetcher(() => json("", 500));
    const err = await fetchEcosFx(DATE, KEY, fetcher, NOW).catch((e) => e);
    expect(err).toBeInstanceOf(SourceError);
    expect(err).toMatchObject({ source: "ecos-fx", code: "http-500" });
    expect(String(err.message)).not.toContain(KEY);
    expect(String(err.message)).not.toContain(encodeURIComponent(KEY));
  });

  it("JSON 이 아닌 응답 → code shape", async () => {
    const { fetcher } = ecosFetcher(() => new Response("<html>"));
    await expect(fetchEcosFx(DATE, KEY, fetcher, NOW)).rejects.toMatchObject({ source: "ecos-fx", code: "shape" });
  });

  it("키가 없으면 요청 없이 no-key", async () => {
    const { fetcher, urls } = ecosFetcher(DAY_OK);
    await expect(fetchEcosFx(DATE, undefined, fetcher, NOW)).rejects.toMatchObject({ source: "ecos-fx", code: "no-key" });
    expect(urls).toEqual([]);
  });
});

// 작업 0526 리뷰 꼭 고침 1 — 항목 하나의 실패가 받은 통화를 버리지 않음 (builder: fetchEcosFx(..., failures) · 실패한 항목은 failures 에 담음)
describe("항목별로 받기 — 일부만 실패 (리뷰 꼭 고침)", () => {
  it("한 항목이 HTTP 오류여도 나머지 두 통화는 돌려줌 · 실패는 failures 에 항목 · 코드만", async () => {
    const { fetcher } = ecosFetcher((item) => (item === "0000034" ? json("", 500) : DAY_OK(item)));
    const failures: { item: string; error: SourceError }[] = [];
    const rows = await fetchEcosFx(DATE, KEY, fetcher, NOW, failures);
    expect(rows.map((r) => r.currency).sort()).toEqual(["TWD", "VND"]);
    expect(failures.map((f) => [f.item, f.error.code])).toEqual([["0000034", "http-500"]]);
  });

  it("한 항목이 RESULT 오류(호출 제한)여도 같음 · 두 항목이 실패해도 받은 하나는 돌려줌", async () => {
    const { fetcher } = ecosFetcher((item) => (item === "0000035" ? DAY_OK(item) : json(result("ERROR-602", "과도한 호출로 접속이 제한됩니다."))));
    const failures: { item: string; error: SourceError }[] = [];
    const rows = await fetchEcosFx(DATE, KEY, fetcher, NOW, failures);
    expect(rows.map((r) => r.currency)).toEqual(["VND"]);
    expect(failures.map((f) => f.item).sort()).toEqual(["0000031", "0000034"]);
    expect(failures.every((f) => f.error.code === "ERROR-602")).toBe(true);
  });

  it("데이터 없음(INFO-200)은 실패가 아님 — failures 가 비어 있음", async () => {
    const { fetcher } = ecosFetcher((item) => (item === "0000034" ? json(NO_DATA) : DAY_OK(item)));
    const failures: { item: string; error: SourceError }[] = [];
    await fetchEcosFx(DATE, KEY, fetcher, NOW, failures);
    expect(failures).toEqual([]);
  });

  it("세 항목 모두 실패일 때만 던짐 (첫 실패의 오류 · 키 없음)", async () => {
    const { fetcher } = ecosFetcher(() => json("", 500));
    const err = await fetchEcosFx(DATE, KEY, fetcher, NOW).catch((e) => e);
    expect(err).toMatchObject({ source: "ecos-fx", code: "http-500" });
    expect(String(err.message)).not.toContain(KEY);
  });
});
