// GitHub Actions 가 부름: 오류 보고 파일 + 이슈 #706 의 기존 댓글 → 새로 쓸 댓글 본문 파일 (작업 0532)
//   node --experimental-strip-types apps/api/scripts/ga4-error-comments.ts <보고 파일> <기존 댓글(줄마다 JSON 글)> <출력 폴더>
//   보고 파일이 없거나 깨졌으면 "요청 실패" · 기존 댓글을 못 읽으면 실패(중복 댓글 방지)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { plannedComments, type ErrorReportFile } from "../src/features/ga4/sync/error-report.ts";

const [reportFile, commentsFile, outDir] = process.argv.slice(2);
if (!reportFile || !commentsFile || !outDir) throw new Error("인자가 필요합니다: <보고 파일> <기존 댓글> <출력 폴더>");

const bodies = readFileSync(commentsFile, "utf8")
  .split("\n")
  .filter(Boolean)
  .map((line) => String(JSON.parse(line)));
const report: ErrorReportFile | null = existsSync(reportFile) ? JSON.parse(readFileSync(reportFile, "utf8")) : null;
const yesterday = new Date(Date.now() + 9 * 3600_000 - 86400_000).toISOString().slice(0, 10); // 한국 날짜 기준 어제

mkdirSync(outDir, { recursive: true });
const planned = plannedComments(report, yesterday, bodies);
for (const { day, body } of planned) writeFileSync(`${outDir}/${day}.md`, `${body}\n`);
process.stdout.write(`새로 쓸 댓글 ${planned.length}개\n`);
