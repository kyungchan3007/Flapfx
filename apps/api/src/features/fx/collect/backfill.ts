// 한 번 채우기 — 배포 뒤 한 번 (작업 0526 · POST /fx/backfill)
//   ECOS 731Y001 로 베트남 동 · 필리핀 페소 · 대만 달러 최근 1년치 · 같은 실행에서 예비로 남은 두 날(2026-04-06 · 09-15)을 수출입은행 값으로 다시 받음
//   받은 값만 저장(공식이라 덮어씀) · 못 받으면 그대로 · 다시 불러도 같은 결과(줄이 늘지 않음)
import { type EcosFxFailure, fetchEcosFxRange } from "../sources/ecos-fx";
import { errorText } from "../../../shared/collect/scrub";
import { SourceError, sourceMessage } from "../../../shared/collect/source-error";
import { type CollectResult, type RateStore, collectDay } from "./collect";
import { type RebuildResult, requestRebuild } from "./daily";

/** 예비 출처로 들어간 날 — 22개 통화를 수출입은행 값으로 다시 받음 */
export const BACKFILL_KOREAEXIM_DATES = ["2026-04-06", "2026-09-15"] as const;

export type BackfillResult = {
  ecos: { status: "ok" | "empty" | "error"; rows: number };
  koreaexim: { date: string; status: CollectResult["status"]; rows: number }[];
  rebuild: RebuildResult | "not-needed";
};

type Deps = { store: RateStore; today: string; ecosKey?: string; koreaeximKey?: string; deployHook?: string; fetcher?: typeof fetch; now?: () => Date };

const oneYearBefore = (today: string) => new Date(Date.parse(`${today}T00:00:00Z`) - 365 * 86400_000).toISOString().slice(0, 10);

export async function backfillFx(deps: Deps): Promise<BackfillResult> {
  const now = deps.now ?? (() => new Date());
  const key = deps.ecosKey ?? "";
  const runId = await deps.store.startRun("ecos-fx-backfill", now().toISOString());
  let ecos: BackfillResult["ecos"];
  let message: string | null = null;
  try {
    // 영업일 약 250일 × 3 — 항목마다 한 번에 받도록 한도를 넉넉히 (400)
    const failures: EcosFxFailure[] = [];
    const rows = await fetchEcosFxRange(oneYearBefore(deps.today), deps.today, deps.ecosKey, deps.fetcher, now, 400, failures);
    if (failures.length > 0) message = sourceMessage("ecos-fx", "partial", `일부 항목 실패 ${failures.map((f) => `${f.item} ${f.error.code}`).join(" · ")}`);
    ecos = rows.length === 0 ? { status: "empty", rows: 0 } : { status: "ok", rows: await deps.store.saveRates(rows) };
  } catch (e) {
    message = e instanceof SourceError ? sourceMessage("ecos-fx", e.code, errorText(e, key)) : errorText(e, key);
    ecos = { status: "error", rows: 0 };
  }
  await deps.store.finishRun(runId, { source: "ecos-fx-backfill", status: ecos.status, rows: ecos.rows, message, finishedAt: now().toISOString() });

  const koreaexim: BackfillResult["koreaexim"] = [];
  for (const date of BACKFILL_KOREAEXIM_DATES) {
    const r = await collectDay(deps.store, date, { koreaeximKey: deps.koreaeximKey, fetcher: deps.fetcher, now: deps.now, fallback: false });
    koreaexim.push({ date, status: r.status, rows: r.rows });
  }

  const saved = ecos.rows > 0 || koreaexim.some((r) => r.rows > 0);
  return { ecos, koreaexim, rebuild: saved ? await requestRebuild(deps) : "not-needed" };
}
