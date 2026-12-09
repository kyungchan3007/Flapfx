// 외부 출처 실패 — 모든 수집 출처가 이 오류 하나를 씀 (작업 0404 · 예전 SourceError · KcsError · KosisError · EcosError · AirfareError)
//   "데이터 없음"이 아니라 "실패"를 알렸을 때 · code 는 짧은 기계용 이유(http-500 · shape · result-3 …)
//   수집 메시지 "출처 이유: 글" 을 쓰는 쪽(sourceMessage)과 읽는 쪽(sourceCode · 사이트 상태 화면)이 이 파일 하나에 있음

export type SourceName = "koreaexim" | "frankfurter" | "worldbank" | "kcs" | "kosis" | "ecos" | "ecos-fx" | "serpapi";

/** 실행 기록 메시지 앞머리(`${name}: ${message}`)가 예전과 같게 출처별 이름을 유지 — koreaexim · frankfurter 는 예전에도 이름을 쓰지 않음 */
const NAMES: Partial<Record<SourceName, string>> = { kcs: "KcsError", kosis: "KosisError", ecos: "EcosError", serpapi: "AirfareError" };

export class SourceError extends Error {
  // 필드로 씀 — 생성자 매개변수 속성은 node 타입 지우기 실행에서 못 읽음 (erasableSyntaxOnly · 작업 0148)
  readonly source: SourceName;
  readonly code: string;
  constructor(source: SourceName, code: string, message: string) {
    super(message);
    this.source = source;
    this.code = code;
    const name = NAMES[source];
    if (name) this.name = name;
  }
}

/** HTTP 응답이 실패면 http-<상태> 로 던짐 */
export function ensureOk(source: SourceName, res: Response): void {
  if (!res.ok) throw new SourceError(source, `http-${res.status}`, `HTTP ${res.status}`);
}

/** 수집 메시지 "koreaexim no-key: 글" — 사이트 상태 화면이 이유(no-key)만 꺼내 보여 줌 */
export const sourceMessage = (source: SourceName, code: string, text: string): string => `${source} ${code}: ${text}`;

/** 수집 메시지에서 이유만 꺼냄 · 모양이 다르면 null (원본 글은 내보내지 않음) */
export function sourceCode(message: string | null): string | null {
  const m = message?.match(/^(?:koreaexim|frankfurter|worldbank)\s+([a-z0-9-]{1,32}):/);
  return m ? m[1] : null;
}
