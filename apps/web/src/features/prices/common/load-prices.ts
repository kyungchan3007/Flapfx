// 여행 물가 목록 라우트(/prices · /prices/currency/[code])의 자료 받기 — 빌드 때 우리 API 에서 (매일 다시 빌드)
import { api } from "@hav/shared/api";
import { logFetchFailure } from "@/shared/errors/fetch-log";
import { loadSideViews } from "../country/load";
import { sideEntry } from "../side/side-view";

/** logName = 실패 기록에 남길 페이지 이름 */
export async function loadPrices(logName: string) {
  const [levels, signals] = await Promise.all([api.priceLevels(), api.signals()]);
  logFetchFailure(logName, "물가 수준", levels);
  logFetchFailure(logName, "환율 신호", signals);
  // 목록 나라 사이드바 내용 — 나라 페이지와 같은 계산 · 물가를 못 받았으면 비워 링크 그대로 (작업 0361)
  const side = levels.ok ? (await loadSideViews(levels.data)).map(sideEntry) : [];
  return { levels, signals, side };
}
