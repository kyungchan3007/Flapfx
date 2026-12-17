// 작업 목록 응답 캐시 — 구간 길이와 지울 경로 (작업 0607)
//   구간 5분: 동기화 · 막힘 기록은 바로 지우므로 구간은 "놓친 변경의 최대 지연"만 정함 (상태 API 와 같음)
//   경로 둘: 같은 응답이 /v1/tasks 와 옛 주소 /tasks 로 나감 → 키가 둘
//   동기화 스크립트가 node strip-types 로 import 함 → 이 파일은 값만 둠
export const TASKS_BUCKET_MS = 5 * 60_000;
export const TASKS_CACHE_PATHS = ["/v1/tasks", "/tasks"] as const;
