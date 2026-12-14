// GA4 유입 API 계약 — GET /ga4 (작업 0324) · 빈 D1 이면 빈 목록 · 받은 0 은 0
import { z } from "zod";
import { IsoDate } from "../utils/date";

const Count = z.number().int().nonnegative();

const Rate = z.number().min(0).max(1);

/** 페이지별 머무름 (작업 0349) — users · engagementSeconds 는 못 받았거나 예전 응답이면 null (작업 0566) · 기간 안 합 · 참여율 = 참여한 세션 ÷ 세션 · 이탈률 = 1 − 참여율 · 세션당 페이지뷰 = 페이지뷰 ÷ 세션 (GA4 정의) */
export const PageEngagement = z.object({
  from: IsoDate,
  to: IsoDate,
  pages: z.array(z.object({ path: z.string(), views: Count, sessions: Count, engagementRate: Rate, bounceRate: Rate, viewsPerSession: z.number().nonnegative(), users: Count.nullable().default(null), engagementSeconds: z.number().nonnegative().nullable().default(null) })),
});
export type PageEngagement = z.infer<typeof PageEngagement>;

/** 버튼 클릭 (작업 0359) — 최근 28일 이벤트별 합 · since = 이벤트를 보내기 시작한 날 · users 는 날짜별 누른 사람 수의 합(여러 날 누른 같은 사람은 겹쳐 셈) */
export const ClickEvents = z.object({
  from: IsoDate,
  to: IsoDate,
  since: IsoDate,
  events: z.array(z.object({ name: z.string(), count: Count, users: Count })),
});
export type ClickEvents = z.infer<typeof ClickEvents>;

/** 사람 판별 값 (작업 0374) — 최근 28일 · 참여 세션 · 참여 시간은 받지 못하면 null · devices · countries 는 세션 많은 위 5개 */
const HumanGroup = z.object({ name: z.string(), users: Count, sessions: Count, engagedSessions: Count.nullable() });
export const HumanReport = z.object({
  from: IsoDate,
  to: IsoDate,
  days: z.array(z.object({ day: IsoDate, users: Count, sessions: Count, engagedSessions: Count.nullable(), engagementSeconds: z.number().nonnegative().nullable() })),
  devices: z.array(HumanGroup),
  countries: z.array(HumanGroup),
});
export type HumanReport = z.infer<typeof HumanReport>;

/** 인스타 유입 (작업 0374) — link = 리퍼러(instagram.com · l.instagram.com) · utm = utm_source=instagram · 받지 못하면 null */
const Visits = z.object({ sessions: Count, users: Count });

/** 브라우저 오류 (작업 0520) — GA4 exception 이벤트 · 최근 28일 · messages 는 문구 보고서를 못 받으면 null (맞춤 측정기준 미등록) */
export const ErrorReport = z.object({
  from: IsoDate,
  to: IsoDate,
  days: z.array(z.object({ day: IsoDate, count: Count })),
  messages: z.array(z.object({ kind: z.string(), text: z.string(), count: Count })).nullable(),
  paths: z.array(z.object({ path: z.string(), count: Count })),
  yesterday: z.object({ day: IsoDate, count: Count, top: z.string().nullable() }),
});
export type ErrorReport = z.infer<typeof ErrorReport>;

/** 첫 화면 검색에서 고른 나라 (작업 0566) — 최근 28일 · code 는 웹이 보낸 세 글자 나라 코드 · 횟수 많은 순 */
export const SearchCountries = z.object({
  from: IsoDate,
  to: IsoDate,
  countries: z.array(z.object({ code: z.string(), count: Count })),
});
export type SearchCountries = z.infer<typeof SearchCountries>;

export const Ga4Report = z.object({
  /** 날짜별 · 최근 날부터 */
  daily: z.array(z.object({ day: IsoDate, users: Count, sessions: Count, pageViews: Count })),
  /** 유입 경로별 기간 합 · 세션 많은 순 · 위 20개 */
  sources: z.array(z.object({ source: z.string(), medium: z.string(), campaign: z.string(), sessions: Count, users: Count })),
  /** 페이지별 기간 합 · 조회 많은 순 · 위 20개 */
  pages: z.array(z.object({ path: z.string(), views: Count })),
  /** 페이지별 머무름 · 최근 28일 · 없으면 null · 예전 응답에는 없어서 기본값 (작업 0349) */
  engagement: PageEngagement.nullable().default(null),
  /** 시작 날 기준값 — 처음 한 번 저장하고 바꾸지 않음 · 없으면 null */
  baseline: PageEngagement.nullable().default(null),
  /** 버튼 클릭 · 없으면 null · 예전 응답에는 없어서 기본값 (작업 0359) */
  clicks: ClickEvents.nullable().default(null),
  /** 사람 판별 값 · 없으면 null · 예전 응답에는 없어서 기본값 (작업 0374) */
  human: HumanReport.nullable().default(null),
  /** 인스타 유입 · 없으면 null · 예전 응답에는 없어서 기본값 (작업 0374) */
  instagram: z.object({ link: Visits, utm: Visits }).nullable().default(null),
  /** 브라우저 오류 · 없으면 null · 예전 응답에는 없어서 기본값 (작업 0520) */
  errors: ErrorReport.nullable().default(null),
  /** 검색에서 고른 나라 · 없으면 null · 예전 응답에는 없어서 기본값 (작업 0566) */
  searchCountries: SearchCountries.nullable().default(null),
});
export type Ga4Report = z.infer<typeof Ga4Report>;
