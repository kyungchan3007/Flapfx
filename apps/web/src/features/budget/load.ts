// /budget 과 /budget/<금액> 이 함께 쓰는 자료 — 빌드 때 받은 값만 · 못 받으면 null (작업 0537 · 0560)
import { api } from "@hav/shared/api";
import { logFetchFailure } from "@/shared/errors/fetch-log";

export async function loadBudget() {
  const [calendar, levels] = await Promise.all([api.airfareCalendar(), api.priceLevels()]);
  logFetchFailure("예산 순위", "항공권 달력", calendar);
  logFetchFailure("예산 순위", "물가", levels);
  return { calendar: calendar.ok ? calendar.data : null, levels: levels.ok ? levels.data : null };
}
