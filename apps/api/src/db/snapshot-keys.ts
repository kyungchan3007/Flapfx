// team_snapshots 표의 키 — 새 표 없이 JSON 한 장씩 두는 자료 (작업 0341 · 0349 · 0359 · 0374)
//   쓰는 쪽(GitHub Actions 스크립트 · features/*/sync)과 읽는 쪽(Worker store · summary)이 이 표 하나를 봄
//   의존 없음: node --experimental-strip-types 로 바로 도는 스크립트가 .ts 상대 경로로 가져옴
export const SNAPSHOT_KEYS = {
  todayIssue: "today-issue",
  gateRuns: "gate-runs",
  ga4Engagement: "ga4-page-engagement",
  ga4EngagementBaseline: "ga4-page-engagement-baseline",
  ga4Clicks: "ga4-click-events",
  ga4Human: "ga4-human",
  ga4Errors: "ga4-exceptions",
  ga4SearchCountries: "ga4-search-countries",
  lastSync: "tasks-last-sync", // 기록 · 이슈 · PR 목록을 마지막으로 받은 시각 한 줄 (작업 0500 · 행마다 시각을 안 바꾸므로)
} as const;
