// GA4 표 한 줄 모양 — ga4_daily · ga4_sources · ga4_pages (작업 0324)
//   쓰는 쪽(sync/report.ts · 스크립트)과 읽는 쪽(store · summary · instagram)이 같이 씀 · 의존 없음

export type Ga4DailyRow = { day: string; users: number; sessions: number; pageViews: number };
export type Ga4SourceRow = { day: string; source: string; medium: string; campaign: string; sessions: number; users: number };
export type Ga4PageRow = { day: string; path: string; views: number };
