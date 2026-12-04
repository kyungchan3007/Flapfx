// 항공권 출발일 달력 API — 읽기 전용 (쓰기 · 수집 경로 없음 · 수집은 예약 실행만) · 작업 0234
import { AirfareCalendar } from "@hav/shared/airfare";
import { cached } from "../../db/cache";
import { calendarOf } from "./calendar";
import { latestCalendarRows } from "./store";
import { createRoute, documented, json } from "../../shared/http/openapi";

const calendarDoc = createRoute({ method: "get", path: "/calendar", summary: "항공권 출발일 달력", responses: { 200: json(AirfareCalendar) } });

export const airfareRoutes = documented(calendarDoc).get("/calendar", cached(), async (c) => {
  const body: AirfareCalendar = calendarOf(await latestCalendarRows(c.env.DB));
  return c.json(body);
});
