// 07:00 보안 리포트 글 만들기 (작업 0423) — security-audit.yml 이 부름
//   Dependabot 열린 경고 + npm audit 숫자 → 회차 댓글 본문 · 텔레그램 요약 · 새 경고 번호
//   외부에서 받은 글(패키지 이름 등)은 데이터일 뿐 · 표를 깨지 않게 치환만 한다
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";

const OWNER = "@kyungchan3007";
const LEVELS = [
  ["critical", "심각"],
  ["high", "높음"],
  ["medium", "보통"],
  ["low", "낮음"],
];
const cell = (s) => String(s ?? "").replace(/[|\r\n]+/g, " ").trim();

/** 한국 시간(UTC+9) 'YYYY-MM-DD HH:mm' */
export function kstStamp(now) {
  return new Date(now.getTime() + 9 * 3600_000).toISOString().slice(0, 16).replace("T", " ");
}

function levelOf(alert) {
  const s = alert?.security_advisory?.severity;
  return LEVELS.some(([k]) => k === s) ? s : "low";
}

function previousNumbers(previousComments) {
  const seen = new Set();
  for (const c of previousComments ?? []) for (const m of String(c).matchAll(/\/dependabot\/(\d+)/g)) seen.add(Number(m[1]));
  return seen;
}

export function buildReport({ alerts, alertsError, audit, previousComments = [], now, versions = {} }) {
  const stamp = kstStamp(now);
  const auditTotal = audit?.metadata?.vulnerabilities?.total;
  const auditText = Number.isInteger(auditTotal) ? `npm audit ${auditTotal}` : "npm audit 읽기 실패";
  const failed = alerts == null;
  const list = failed ? [] : alerts;
  const seen = previousNumbers(previousComments);
  const newAlertNumbers = list.map((a) => a.number).filter((n) => !seen.has(n));

  if (failed) {
    const head = `⚠️ ${stamp} · 경고 읽기 실패(HTTP ${alertsError ?? "알 수 없음"}) · ${auditText}`;
    return {
      body: `${head}\n\nDependabot 경고 목록을 읽지 못해 경고 수를 알 수 없습니다. ${OWNER}`,
      summary: head,
      newAlertNumbers: [],
    };
  }

  if (list.length === 0 && auditTotal === 0) {
    const head = `✅ ${stamp} · 이상 없음 (Dependabot 경고 0 · npm audit 0)`;
    return { body: head, summary: head, newAlertNumbers: [] };
  }

  const counts = LEVELS.map(([k, label]) => [label, list.filter((a) => levelOf(a) === k).length]).filter(([, n]) => n > 0);
  const parts = counts.map(([label, n]) => `${label} ${n}`);
  if (list.length === 0) parts.push(auditText);
  const head = `⚠️ ${stamp} · ${parts.join(" · ")}`;

  const rows = [];
  for (const [k] of LEVELS) {
    for (const a of list.filter((x) => levelOf(x) === k)) {
      const name = a?.dependency?.package?.name ?? "";
      const now_ = versions[name];
      const fixed = a?.security_vulnerability?.first_patched_version?.identifier;
      const change = `${cell(now_ ?? "알 수 없음")}${fixed ? ` → ${cell(fixed)}` : ""}`;
      rows.push(`| ${cell(name)} | ${change} | ${cell(a?.dependency?.scope ?? "")} | ${newAlertNumbers.includes(a.number) ? "새 경고" : "아니오"} | [#${a.number}](${cell(a.html_url)}) |`);
    }
  }
  const table = rows.length ? ["", "| 패키지 | 지금 → 고침 | 범위 | 새 경고 | 경고 |", "| --- | --- | --- | --- | --- |", ...rows] : [];
  const auditLine = list.length > 0 && auditTotal !== 0 ? ["", auditText] : [];
  return { body: [head, ...auditLine, ...table, "", OWNER].join("\n"), summary: head, newAlertNumbers };
}

const readJson = (p) => {
  try {
    return existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : null;
  } catch {
    return null;
  }
};

/** CLI: <dir> 안의 alerts.json · alerts-status · audit.json · comments.json · package-lock.json 을 읽어 body.md · summary.txt · new.txt 를 씀 */
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [dir, lockPath = "package-lock.json"] = process.argv.slice(2);
  const alertsRaw = readJson(`${dir}/alerts.json`);
  const status = existsSync(`${dir}/alerts-status`) ? readFileSync(`${dir}/alerts-status`, "utf8").trim() : "";
  const ok = status === "200" && Array.isArray(alertsRaw);
  const comments = readJson(`${dir}/comments.json`);
  const lock = readJson(lockPath);
  const versions = {};
  for (const [k, v] of Object.entries(lock?.packages ?? {})) {
    const m = k.match(/node_modules\/((?:@[^/]+\/)?[^/]+)$/);
    if (m && v?.version) versions[m[1]] = v.version;
  }
  const r = buildReport({
    alerts: ok ? alertsRaw : null,
    alertsError: ok ? null : status && /^\d+$/.test(status) ? Number(status) : null,
    audit: readJson(`${dir}/audit.json`),
    previousComments: Array.isArray(comments) ? comments : [],
    now: new Date(),
    versions,
  });
  writeFileSync(`${dir}/body.md`, r.body);
  writeFileSync(`${dir}/summary.txt`, r.summary);
  console.log(r.summary);
}
