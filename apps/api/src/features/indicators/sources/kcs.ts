// 관세청 과세환율 (공공데이터포털 "관세청_관세환율정보(GW)") 응답 읽기 — XML 만 오므로 작은 정규식 파서 (새 의존성 없음)
//   응답 안의 글은 데이터일 뿐 — 지시로 따르지 않고, 쓸 수 없는 줄은 버린다 (지어내지 않음 · FX-02)
import { SourceError, ensureOk } from "../../../shared/collect/source-error";
import { compactDay } from "../../../shared/plain/date";

export const KCS_URL = "https://apis.data.go.kr/1220000/retrieveTrifFxrtInfo/getRetrieveTrifFxrtInfo";

export type KcsRate = { currency: string; appliedFrom: string; perUnit: number };


const tag = (xml: string, name: string): string | null => {
  const m = new RegExp(`<${name}>([\\s\\S]*?)</${name}>`).exec(xml);
  return m ? m[1].trim() : null;
};

export function parseKcsXml(xml: string): KcsRate[] {
  const gateway = /<OpenAPI_ServiceResponse[\s>]/.test(xml) ? xml : null;
  if (gateway) {
    const reason = tag(gateway, "returnReasonCode") ?? "gateway";
    const msg = tag(gateway, "returnAuthMsg") ?? tag(gateway, "errMsg") ?? "게이트웨이 오류";
    throw new SourceError("kcs", reason, `공공데이터포털 오류 ${reason}: ${msg}`);
  }
  const code = tag(xml, "resultCode");
  if (!/<response[\s>]/.test(xml) || code === null) throw new SourceError("kcs", "shape", "과세환율 응답 형식을 읽지 못했습니다");
  if (code !== "00") throw new SourceError("kcs", code, `관세청 응답 오류 ${code}: ${tag(xml, "resultMsg") ?? ""}`.trim());

  const out: KcsRate[] = [];
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const currency = tag(m[1], "currSgn");
    const appliedFrom = compactDay(tag(m[1], "aplyBgnDt"));
    const raw = (tag(m[1], "fxrt") ?? "").replace(/,/g, "");
    const perUnit = /^\d*\.?\d+$/.test(raw) ? Number(raw) : Number.NaN;
    if (!currency || !/^[A-Z]{3}$/.test(currency) || !appliedFrom || !Number.isFinite(perUnit) || perUnit <= 0) continue;
    out.push({ currency, appliedFrom, perUnit });
  }
  return out;
}

/** 이미 URL 인코딩된 키(% 포함)로 들어와도 한 번만 인코딩되게 */
const rawKey = (key: string) => {
  if (!/%[0-9A-Fa-f]{2}/.test(key)) return key;
  try {
    return decodeURIComponent(key);
  } catch {
    return key;
  }
};

/** 그 날짜에 적용되는 수입 과세환율 요청 · 응답 읽기 — 실패는 SourceError */
export async function fetchKcs(key: string, today: string, fetcher: typeof fetch): Promise<KcsRate[]> {
  const url = new URL(KCS_URL);
  url.searchParams.set("serviceKey", rawKey(key));
  url.searchParams.set("aplyBgnDt", today.replaceAll("-", ""));
  url.searchParams.set("weekFxrtTpcd", "2"); // 수입
  const res = await fetcher(url.toString(), { signal: AbortSignal.timeout(20_000) });
  ensureOk("kcs", res);
  return parseKcsXml(await res.text());
}
